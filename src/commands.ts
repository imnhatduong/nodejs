/**
 * Utility types used here:
 *   Omit<Product, ...>     — NewProduct: add-command input shape
 *   ReadonlyArray<...>     — SearchResult: immutable query results
 */

// Constants
import { LOW_STOCK_THRESHOLD } from './constants';

// Types
import type { Product, NewProduct, SearchResult } from './types';

// Store
import { withLock, withReadLock } from './store';

// UI
import { renderTable } from './ui';

// Utils
import { clr, now, parsePrice, parseQuantity } from './utils';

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
