import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert';
import { renderTable } from '../ui.js';
import type { ImmutableProduct } from '../types.js';

describe('UI', () => {
  let consoleOutputs: string[];

  beforeEach(() => {
    consoleOutputs = [];
    mock.method(console, 'log', (output: string) => {
      consoleOutputs.push(output);
    });
  });

  afterEach(() => {
    mock.restoreAll();
  });

  describe('renderTable', () => {
    const mockProducts: ImmutableProduct[] = [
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
        quantity: 3,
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

    it('should render table with products', () => {
      renderTable(mockProducts, 5);

      const output = consoleOutputs.join('\n');

      // Should have header, divider, rows, and footer
      assert.ok(consoleOutputs.length > 0);

      assert.ok(output.includes('ID'));
      assert.ok(output.includes('Name'));
      assert.ok(output.includes('Price'));
      assert.ok(output.includes('Qty'));
      assert.ok(output.includes('Wireless Mouse'));
      assert.ok(output.includes('Bluetooth Keyboard'));
      assert.ok(output.includes('USB-C Hub'));
    });

    it('should display message for empty product list', () => {
      renderTable([], 5);

      const output = consoleOutputs.join('\n');
      assert.ok(output.toLowerCase().includes('no products'));
    });

    it('should format prices correctly', () => {
      renderTable(mockProducts, 5);

      const output = consoleOutputs.join('\n');

      assert.ok(output.includes('$25.99'));
      assert.ok(output.includes('$79.99'));
      assert.ok(output.includes('$45.50'));
    });

    it('should format dates correctly', () => {
      renderTable(mockProducts, 5);

      const output = consoleOutputs.join('\n');

      assert.ok(output.includes('2024-01-15 10:00:00'));
    });

    it('should highlight low stock items', () => {
      renderTable(mockProducts, 5);

      const output = consoleOutputs.join('\n');

      // Product with quantity 3 should be marked as low stock
      assert.ok(output.includes('LOW'));
    });

    it('should show correct footer statistics', () => {
      renderTable(mockProducts, 5);

      const output = consoleOutputs.join('\n');

      assert.ok(output.includes('3 product'));
      assert.ok(output.includes('low stock'));
    });

    it('should show all stocked when no low stock', () => {
      const highStockProducts: ImmutableProduct[] = [
        {
          id: 1,
          name: 'Product',
          price: 10,
          quantity: 100,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];

      renderTable(highStockProducts, 5);

      const output = consoleOutputs.join('\n');

      assert.ok(output.includes('all stocked'));
    });

    it('should truncate long product names', () => {
      const longNameProducts: ImmutableProduct[] = [
        {
          id: 1,
          name: 'This is a very long product name that should be truncated',
          price: 10,
          quantity: 5,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];

      renderTable(longNameProducts, 5);

      const output = consoleOutputs.join('\n');

      // Should contain ellipsis for truncated name
      assert.ok(output.includes('…'));
    });

    it('should handle single product', () => {
      const singleProduct: ImmutableProduct[] = [
        {
          id: 1,
          name: 'Single Product',
          price: 10,
          quantity: 5,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];

      renderTable(singleProduct, 5);

      const output = consoleOutputs.join('\n');

      assert.ok(output.includes('Single Product'));
      assert.ok(output.includes('1 product'));
    });

    it('should use custom low stock threshold', () => {
      const lowStockProducts: ImmutableProduct[] = [
        {
          id: 1,
          name: 'Product',
          price: 10,
          quantity: 8,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];

      renderTable(lowStockProducts, 10);

      const output = consoleOutputs.join('\n');

      assert.ok(output.includes('LOW'));
      assert.ok(output.includes('1 low stock'));
    });

    it('should render table dividers', () => {
      renderTable(mockProducts, 5);

      const output = consoleOutputs.join('\n');

      // Should contain divider characters (─)
      assert.ok(output.includes('─'));
    });

    it('should handle products with zero quantity', () => {
      const zeroQtyProducts: ImmutableProduct[] = [
        {
          id: 1,
          name: 'Out of Stock Product',
          price: 10,
          quantity: 0,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];

      renderTable(zeroQtyProducts, 5);

      const output = consoleOutputs.join('\n');

      assert.ok(output.includes('LOW'));
      assert.ok(output.includes('0'));
    });

    it('should display all columns', () => {
      renderTable(mockProducts, 5);

      const output = consoleOutputs.join('\n');

      // Check for all column headers
      assert.ok(output.includes('Created At'));
      assert.ok(output.includes('Updated At'));
    });
  });

  describe('Table formatting edge cases', () => {
    it('should handle products with special characters in name', () => {
      const specialCharProducts: ImmutableProduct[] = [
        {
          id: 1,
          name: 'Product™ © Registered',
          price: 10,
          quantity: 5,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];

      renderTable(specialCharProducts, 5);

      assert.ok(consoleOutputs.length > 0);
    });

    it('should handle products with very short names', () => {
      const shortNameProducts: ImmutableProduct[] = [
        {
          id: 1,
          name: 'A',
          price: 10,
          quantity: 5,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];

      renderTable(shortNameProducts, 5);

      const output = consoleOutputs.join('\n');

      assert.ok(output.includes('A'));
    });

    it('should handle large quantities', () => {
      const largeQtyProducts: ImmutableProduct[] = [
        {
          id: 1,
          name: 'High Volume Product',
          price: 10,
          quantity: 999999,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        },
      ];

      renderTable(largeQtyProducts, 5);

      const output = consoleOutputs.join('\n');

      // Large quantities get truncated with ellipsis
      assert.ok(output.includes('9999'));
    });
  });
});
