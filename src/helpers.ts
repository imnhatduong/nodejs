import type { Defined, Optional, Product } from './types.js';

/**
 * findById — returns Optional<Product> (T | undefined).
 *
 * Callers must narrow with a guard before using the result.
 * This makes the "not found" path explicit at the type level.
 */
export function findById(products: Product[], id: number): Optional<Product> {
  return products.find(p => p.id === id);
}

/**
 * requireById — wraps findById and throws if absent.
 *
 * Returns Defined<Optional<Product>> = Product (NonNullable).
 * After this call callers can use the product without further null-checks.
 */
export function requireById(
  products: Product[],
  id: number,
): Defined<Optional<Product>> {
  const product = findById(products, id);
  if (product === undefined) {
    throw new Error(
      `Product with ID ${id} not found. Use 'list' to see available products.`,
    );
  }
  return product;
}
