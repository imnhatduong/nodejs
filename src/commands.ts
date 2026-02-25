/**
 * Utility types used here:
 *   Omit<Product, ...>     — NewProduct: add-command input shape
 *   Partial<Pick<...>>     — UpdatePayload: update-command flags
 *   ReadonlyArray<...>     — SearchResult: immutable query results
 *   Required<UpdatePayload>— guard: ensure at least one field is set
 *   Parameters<typeof fn>  — re-use validation fn signatures in tests
 *   ReturnType             — inferring withLock callback return implicitly
 */

// Constants
import { LOW_STOCK_THRESHOLD } from './constants.js';

// Types
import type {
  Product,
  NewProduct,
  SearchResult,
  UpdatePayload,
  ImmutableProduct,
} from './types.js';

// Store
import { withLock, withReadLock } from './store.js';

// UI
import { renderTable } from './ui.js';

// Utils
import {
  clr,
  fmtField,
  now,
  parseId,
  parsePrice,
  parseQuantity,
} from './utils.js';

// Helpers
import { requireById } from './helpers.js';

/**
 * cmdAdd — inventory-cli add <n> <price> <quantity>
 *
 * Builds a NewProduct (= Omit<Product, "id" | "createdAt" | "updatedAt">)
 * from CLI args. The store appends id + timestamps, completing the Product.
 */
export function cmdAdd(args: string[]): void {
  if (args.length < 3) {
    throw new Error(
      'Usage: inventory-cli add <n> <price> <quantity>\n' +
        'Example: inventory-cli add "Wireless Mouse" 25.99 50',
    );
  }

  const name = args[0]!.trim();
  const price = parsePrice(args[1]!);
  const quantity = parseQuantity(args[2]!);

  if (!name) throw new Error('Product name cannot be empty.');

  // NewProduct = Omit<Product, "id" | "createdAt" | "updatedAt">
  // TypeScript will error if we accidentally include auto-generated fields.
  const incoming: NewProduct = { name, price, quantity };

  withLock(data => {
    const dupe = data.products.find(
      p => p.name.toLowerCase() === incoming.name.toLowerCase(),
    );
    if (dupe !== undefined) {
      throw new Error(
        `A product named "${incoming.name}" already exists (ID: ${dupe.id}). ` +
          `Use 'update ${dupe.id} --name ...' to rename it.`,
      );
    }

    data.lastId += 1;

    // Spread NewProduct + add the generated fields → complete Product
    const product: Product = {
      ...incoming,
      id: data.lastId,
      createdAt: now(),
      updatedAt: now(),
    };

    data.products.push(product);
    console.log(
      clr('green', `✓ Product added successfully (ID: ${product.id})`),
    );
  });
}

/**
 * cmdList — inventory-cli list [--low-stock]
 *
 * Returns SearchResult = ReadonlyArray<ImmutableProduct> internally.
 * The renderer accepts ReadonlyArray so it can never mutate what it displays.
 */
export function cmdList(args: string[]): void {
  const lowStockOnly = args.includes('--low-stock');

  const unknownFlags = args.filter(
    a => a.startsWith('--') && a !== '--low-stock',
  );
  if (unknownFlags.length > 0) {
    throw new Error(
      `Unknown flag(s): ${unknownFlags.join(', ')}. Only --low-stock is supported.`,
    );
  }

  withReadLock(data => {
    // SearchResult = ReadonlyArray<ImmutableProduct>
    const results: SearchResult = lowStockOnly
      ? data.products.filter(p => p.quantity < LOW_STOCK_THRESHOLD)
      : [...data.products];

    const title = lowStockOnly
      ? `📦 Low Stock Products  (threshold: qty < ${LOW_STOCK_THRESHOLD})`
      : `📦 All Products  (${results.length} total)`;

    console.log('\n' + clr('bold', title) + '\n');
    renderTable(results, LOW_STOCK_THRESHOLD);

    if (lowStockOnly && results.length === 0) {
      console.log('  ' + clr('green', '✓ All products have sufficient stock.'));
    }
    console.log('');
  });
}

/**
 * cmdUpdate — inventory-cli update <id> [--name <n>] [--price <p>] [--quantity <q>]
 *
 * Parses flags into UpdatePayload = Partial<Pick<Product, "name"|"price"|"quantity">>.
 * At least one field must be set; we check with Object.keys(payload).length.
 */
export function cmdUpdate(args: string[]): void {
  if (args.length < 1) {
    throw new Error(
      'Usage: inventory-cli update <id> [--name <n>] [--price <p>] [--quantity <q>]\n' +
        'Example: inventory-cli update 1 --name "Bluetooth Mouse" --price 29.99',
    );
  }

  const id: number = parseId(args[0]!);

  // Build UpdatePayload incrementally — Partial<Pick<...>> means all fields optional
  const payload: UpdatePayload = {};

  for (let i = 1; i < args.length; i++) {
    const flag = args[i]!;
    const val = args[i + 1];

    if (flag === '--name') {
      if (val === undefined || val.startsWith('--'))
        throw new Error('--name requires a value.');
      payload.name = val.trim();
      i++;
    } else if (flag === '--price') {
      if (val === undefined || val.startsWith('--'))
        throw new Error('--price requires a value.');
      payload.price = parsePrice(val);
      i++;
    } else if (flag === '--quantity') {
      if (val === undefined || val.startsWith('--'))
        throw new Error('--quantity requires a value.');
      payload.quantity = parseQuantity(val);
      i++;
    } else {
      throw new Error(
        `Unknown flag "${flag}". Valid: --name, --price, --quantity`,
      );
    }
  }

  // Guard: at least one field must be present
  if (Object.keys(payload).length === 0) {
    throw new Error(
      'No fields to update. Provide at least one of: --name, --price, --quantity',
    );
  }

  withLock(data => {
    const product = requireById(data.products, id);

    if (payload.name !== undefined) {
      if (!payload.name) throw new Error('Product name cannot be empty.');
      const conflict = data.products.find(
        p =>
          p.id !== id && p.name.toLowerCase() === payload.name!.toLowerCase(),
      );
      if (conflict !== undefined) {
        throw new Error(
          `Another product is already named "${payload.name}" (ID: ${conflict.id}).`,
        );
      }
      product.name = payload.name;
    }

    if (payload.price !== undefined) product.price = payload.price;
    if (payload.quantity !== undefined) product.quantity = payload.quantity;

    product.updatedAt = now();

    // Build change summary using fmtField with the UpdatePayload keys
    const summary = (
      Object.entries(payload) as Array<
        [keyof UpdatePayload, UpdatePayload[keyof UpdatePayload]]
      >
    )
      .map(([k, v]) => {
        const key = k as 'name' | 'price' | 'quantity';
        return `${key}=${fmtField(key, v as Product[typeof key])}`;
      })
      .join(', ');

    console.log(clr('green', `✓ Product ${id} updated (${summary})`));
  });
}

export function cmdDelete(args: string[]): void {
  if (args.length < 1) {
    throw new Error(
      'Usage: inventory-cli delete <id>\nExample: inventory-cli delete 1',
    );
  }

  const id = parseId(args[0]!);

  withLock(data => {
    const idx = data.products.findIndex(p => p.id === id);
    if (idx === -1) throw new Error(`Product with ID ${id} not found.`);

    const [removed] = data.products.splice(idx, 1) as [Product, ...Product[]];
    console.log(clr('green', `✓ Deleted "${removed.name}" (ID: ${id})`));
  });
}

/**
 * cmdSell — inventory-cli sell <id> <quantity>
 *
 * Uses withLock (critical for concurrency correctness).
 */
export function cmdSell(args: string[]): void {
  if (args.length < 2) {
    throw new Error(
      'Usage: inventory-cli sell <id> <quantity>\nExample: inventory-cli sell 1 5',
    );
  }

  const id = parseId(args[0]!);
  const qty = parseQuantity(args[1]!);

  if (qty === 0) throw new Error('Quantity to sell must be greater than 0.');

  withLock(data => {
    const product = requireById(data.products, id);

    if (product.quantity < qty) {
      throw new Error(
        `Insufficient stock for "${product.name}". ` +
          `Requested: ${qty}, Available: ${product.quantity}.`,
      );
    }

    const before = product.quantity;
    product.quantity -= qty;
    product.updatedAt = now();

    let msg = clr(
      'green',
      `✓ Sold ${qty}× "${product.name}". Stock: ${before} → ${product.quantity}`,
    );

    if (product.quantity < LOW_STOCK_THRESHOLD) {
      msg +=
        '\n  ' +
        clr(
          'yellow',
          `⚠ Low stock alert! Only ${product.quantity} unit(s) remaining.`,
        );
    }

    console.log(msg);
  });
}

export function cmdRestock(args: string[]): void {
  if (args.length < 2) {
    throw new Error(
      'Usage: inventory-cli restock <id> <quantity>\nExample: inventory-cli restock 1 20',
    );
  }

  const id = parseId(args[0]!);
  const qty = parseQuantity(args[1]!);

  if (qty === 0) throw new Error('Quantity to restock must be greater than 0.');

  withLock(data => {
    const product = requireById(data.products, id);
    const before = product.quantity;

    product.quantity += qty;
    product.updatedAt = now();

    console.log(
      clr(
        'green',
        `✓ Restocked "${product.name}" +${qty}. Stock: ${before} → ${product.quantity}`,
      ),
    );
  });
}

/**
 * cmdSearch — inventory-cli search <query>
 *
 * SearchResult = ReadonlyArray<ImmutableProduct> —
 * immutable list of immutable objects passed to renderTable.
 */
export function cmdSearch(args: string[]): void {
  if (args.length < 1) {
    throw new Error(
      'Usage: inventory-cli search <query>\nExample: inventory-cli search "mouse"',
    );
  }

  const query = args[0]!.trim();
  if (!query) throw new Error('Search query cannot be empty.');

  withReadLock(data => {
    const results: SearchResult = data.products.filter(
      (p): p is ImmutableProduct =>
        p.name.toLowerCase().includes(query.toLowerCase()),
    );

    const count = results.length;
    console.log(
      '\n' +
        clr(
          'bold',
          `🔍 Search: "${query}"  (${count} result${count !== 1 ? 's' : ''} found)`,
        ) +
        '\n',
    );

    renderTable(results, LOW_STOCK_THRESHOLD);
    console.log('');
  });
}
