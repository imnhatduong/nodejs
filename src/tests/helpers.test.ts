import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { findById, requireById } from '../helpers';
import type { Product } from '../types';

describe('Helpers', () => {
  let mockProducts: Product[];

  beforeEach(() => {
    mockProducts = [
      {
        id: 1,
        name: 'Wireless Mouse',
        price: 25.99,
        quantity: 50,
        createdAt: '2024-01-15T10:00:00.000Z',
        updatedAt: '2024-01-15T10:00:00.000Z',
      },
      {
        id: 2,
        name: 'Bluetooth Keyboard',
        price: 79.99,
        quantity: 30,
        createdAt: '2024-01-15T11:00:00.000Z',
        updatedAt: '2024-01-15T11:00:00.000Z',
      },
      {
        id: 3,
        name: 'USB-C Hub',
        price: 45.5,
        quantity: 15,
        createdAt: '2024-01-15T12:00:00.000Z',
        updatedAt: '2024-01-15T12:00:00.000Z',
      },
    ];
  });

  describe('findById', () => {
    it('should find product by existing ID', () => {
      const result = findById(mockProducts, 2);
      assert.ok(result !== undefined);
      assert.strictEqual(result?.id, 2);
      assert.strictEqual(result?.name, 'Bluetooth Keyboard');
    });

    it('should return undefined for non-existent ID', () => {
      const result = findById(mockProducts, 999);
      assert.strictEqual(result, undefined);
    });

    it('should return undefined for negative ID', () => {
      const result = findById(mockProducts, -1);
      assert.strictEqual(result, undefined);
    });

    it('should return undefined for zero ID', () => {
      const result = findById(mockProducts, 0);
      assert.strictEqual(result, undefined);
    });

    it('should return the first matching product', () => {
      const result = findById(mockProducts, 1);
      assert.ok(result !== undefined);
      assert.strictEqual(result?.id, 1);
      assert.strictEqual(result?.name, 'Wireless Mouse');
    });
  });

  describe('requireById', () => {
    it('should return product for existing ID', () => {
      const result = requireById(mockProducts, 3);
      assert.ok(result !== undefined);
      assert.strictEqual(result.id, 3);
      assert.strictEqual(result.name, 'USB-C Hub');
    });

    it('should throw error for non-existent ID', () => {
      assert.throws(
        () => requireById(mockProducts, 999),
        { message: /Product with ID 999 not found/ }
      );
    });

    it('should include helpful message in error', () => {
      try {
        requireById(mockProducts, 404);
        assert.fail('Expected error to be thrown');
      } catch (error) {
        assert.ok(error instanceof Error);
        assert.ok((error as Error).message.includes('404'));
        assert.ok((error as Error).message.includes('not found'));
        assert.ok((error as Error).message.includes('list'));
      }
    });

    it('should throw error for zero ID', () => {
      assert.throws(
        () => requireById(mockProducts, 0),
        { message: /Product with ID 0 not found/ }
      );
    });

    it('should return product that can be used without null checks', () => {
      const product = requireById(mockProducts, 2);
      // TypeScript should know product is defined here
      const name = product.name.toUpperCase();
      assert.strictEqual(name, 'BLUETOOTH KEYBOARD');

      const price = product.price * 2;
      assert.strictEqual(price, 159.98);
    });
  });

  describe('Integration scenarios', () => {
    it('should handle empty product list', () => {
      const emptyProducts: Product[] = [];
      assert.strictEqual(findById(emptyProducts, 1), undefined);
      assert.throws(
        () => requireById(emptyProducts, 1),
        { message: /Product with ID 1 not found/ }
      );
    });

    it('should work with single product', () => {
      const singleProduct: Product[] = [
        {
          id: 1,
          name: 'Single Product',
          price: 10,
          quantity: 5,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];
      assert.ok(findById(singleProduct, 1) !== undefined);
      assert.strictEqual(requireById(singleProduct, 1).name, 'Single Product');
      assert.strictEqual(findById(singleProduct, 2), undefined);
    });
  });
});
