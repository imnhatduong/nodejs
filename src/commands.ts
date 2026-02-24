/**
 * Utility types used here:
 *   Omit<Product, ...>     — NewProduct: add-command input shape
 */

import type { Product, NewProduct } from './types';

import { withLock } from './store';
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
