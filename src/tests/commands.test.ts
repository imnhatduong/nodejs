import fs from 'fs';
import path from 'path';

// Set environment variables BEFORE importing modules that use constants
const inventoryFile = path.join(process.cwd(), 'inventory-commands.test.json');
const lockFile = path.join(process.cwd(), 'inventory-commands.test.lock');
process.env.INVENTORY_FILE_PATH = inventoryFile;
process.env.LOCK_FILE_PATH = lockFile;

import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert';
import {
  cmdAdd,
  cmdList,
  cmdUpdate,
  cmdDelete,
  cmdSell,
  cmdRestock,
  cmdSearch,
} from '../commands';
import type { InventoryData } from '../types.js';
import { cleanupTestArtifacts } from './setup';

describe('Commands', () => {
  let consoleOutputs: string[] = [];

  beforeEach(() => {
    // Clean up inventory files from previous tests
    cleanupTestArtifacts();

    // Mock console.log to capture output
    consoleOutputs = [];
    mock.method(console, 'log', (output: string) => {
      consoleOutputs.push(output);
    });
  });

  afterEach(() => {
    mock.restoreAll();

    // Clean up inventory files
    cleanupTestArtifacts();
  });

  describe('cmdAdd', () => {
    beforeEach(() => {
      // Clean up inventory files before each test in this suite
      cleanupTestArtifacts();
    });

    it('should add a new product', () => {
      cmdAdd(['Wireless Mouse', '25.99', '50']);

      const actualInventoryFile = inventoryFile;
      assert.strictEqual(fs.existsSync(actualInventoryFile), true);

      const content = fs.readFileSync(actualInventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;

      assert.strictEqual(data.products.length, 1);
      assert.strictEqual(data.products[0]?.name, 'Wireless Mouse');
      assert.strictEqual(data.products[0]?.price, 25.99);
      assert.strictEqual(data.products[0]?.quantity, 50);
      assert.ok(
        consoleOutputs.some(output =>
          output.includes('Product added successfully'),
        ),
      );
    });

    it('should throw error for missing arguments', () => {
      assert.throws(() => cmdAdd([]), { message: /Usage:/ });
      assert.throws(() => cmdAdd(['Product']), { message: /Usage:/ });
      assert.throws(() => cmdAdd(['Product', '10']), { message: /Usage:/ });
    });

    it('should throw error for empty product name', () => {
      assert.throws(() => cmdAdd(['', '10', '5']), {
        message: /Product name cannot be empty/,
      });
    });

    it('should throw error for duplicate product name', () => {
      cmdAdd(['Product', '10', '5']);
      assert.throws(() => cmdAdd(['Product', '20', '10']), {
        message: /already exists/,
      });
    });

    it('should throw error for case-insensitive duplicate', () => {
      cmdAdd(['product', '10', '5']);
      assert.throws(() => cmdAdd(['PRODUCT', '20', '10']), {
        message: /already exists/,
      });
    });

    it('should reject invalid price', () => {
      assert.throws(() => cmdAdd(['Product', 'invalid', '5']), {
        message: /Invalid price/,
      });
    });

    it('should reject invalid quantity', () => {
      assert.throws(() => cmdAdd(['Product', '10', 'invalid']), {
        message: /Invalid quantity/,
      });
    });
  });

  describe('cmdList', () => {
    beforeEach(() => {
      // Clean up inventory files first, then add test products
      cleanupTestArtifacts();

      // Add some test products
      cmdAdd(['Product 1', '10', '10']);
      cmdAdd(['Product 2', '20', '3']);
      cmdAdd(['Product 3', '30', '15']);
    });

    it('should list all products', () => {
      cmdList([]);

      assert.ok(consoleOutputs.length > 0);
      const output = consoleOutputs.join(' ');
      assert.ok(output.includes('All Products'));
      assert.ok(output.includes('3 total'));
    });

    it('should list only low stock products', () => {
      cmdList(['--low-stock']);

      assert.ok(consoleOutputs.length > 0);
      const output = consoleOutputs.join(' ');
      assert.ok(output.includes('Low Stock'));
    });

    it('should show success message when no low stock products', () => {
      // Delete low stock products
      cmdDelete(['2']);

      cmdList(['--low-stock']);

      const output = consoleOutputs.join(' ');
      assert.ok(output.includes('All products have sufficient stock'));
    });

    it('should reject unknown flags', () => {
      assert.throws(() => cmdList(['--unknown']), {
        message: /Unknown flag/,
      });
    });
  });

  describe('cmdUpdate', () => {
    beforeEach(() => {
      cmdAdd(['Original Product', '10', '5']);
    });

    it('should update product name', () => {
      cmdUpdate(['1', '--name', 'Updated Product']);

      const actualInventoryFile = inventoryFile;
      const content = fs.readFileSync(actualInventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;

      assert.strictEqual(data.products[0]?.name, 'Updated Product');
      assert.ok(consoleOutputs.some(output => output.includes('updated')));
    });

    it('should update product price', () => {
      cmdUpdate(['1', '--price', '25.99']);

      const actualInventoryFile = inventoryFile;
      const content = fs.readFileSync(actualInventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;

      assert.strictEqual(data.products[0]?.price, 25.99);
    });

    it('should update product quantity', () => {
      cmdUpdate(['1', '--quantity', '100']);

      const actualInventoryFile = inventoryFile;
      const content = fs.readFileSync(actualInventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;

      assert.strictEqual(data.products[0]?.quantity, 100);
    });

    it('should update multiple fields', () => {
      cmdUpdate([
        '1',
        '--name',
        'New Name',
        '--price',
        '50',
        '--quantity',
        '20',
      ]);

      const actualInventoryFile = inventoryFile;
      const content = fs.readFileSync(actualInventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;

      assert.strictEqual(data.products[0]?.name, 'New Name');
      assert.strictEqual(data.products[0]?.price, 50);
      assert.strictEqual(data.products[0]?.quantity, 20);
    });

    it('should throw error for missing ID', () => {
      assert.throws(() => cmdUpdate([]), { message: /Usage:/ });
    });

    it('should throw error when no fields provided', () => {
      assert.throws(() => cmdUpdate(['1']), {
        message: /No fields to update/,
      });
    });

    it('should throw error for non-existent product', () => {
      assert.throws(() => cmdUpdate(['999', '--name', 'Test']), {
        message: /not found/,
      });
    });

    it('should throw error for duplicate name', () => {
      cmdAdd(['Product 2', '20', '10']);
      assert.throws(() => cmdUpdate(['1', '--name', 'Product 2']), {
        message: /already named/,
      });
    });

    it('should throw error for empty name', () => {
      assert.throws(() => cmdUpdate(['1', '--name', '']), {
        message: /Product name cannot be empty/,
      });
    });

    it('should throw error for missing flag value', () => {
      assert.throws(() => cmdUpdate(['1', '--name']), {
        message: /requires a value/,
      });
    });
  });

  describe('cmdDelete', () => {
    beforeEach(() => {
      cmdAdd(['Product 1', '10', '5']);
      cmdAdd(['Product 2', '20', '10']);
    });

    it('should delete product by ID', () => {
      cmdDelete(['1']);

      const actualInventoryFile = inventoryFile;
      const content = fs.readFileSync(actualInventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;

      assert.strictEqual(data.products.length, 1);
      assert.strictEqual(data.products[0]?.id, 2);
      assert.ok(consoleOutputs.some(output => output.includes('Deleted')));
    });

    it('should throw error for missing ID', () => {
      assert.throws(() => cmdDelete([]), { message: /Usage:/ });
    });

    it('should throw error for non-existent product', () => {
      assert.throws(() => cmdDelete(['999']), { message: /not found/ });
    });
  });

  describe('cmdSell', () => {
    beforeEach(() => {
      cmdAdd(['Product', '10', '20']);
    });

    it('should decrease product quantity', () => {
      cmdSell(['1', '5']);

      const actualInventoryFile = inventoryFile;
      const content = fs.readFileSync(actualInventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;

      assert.strictEqual(data.products[0]?.quantity, 15);
      assert.ok(consoleOutputs.some(output => output.includes('Sold 5')));
    });

    it('should warn when stock is low after sale', () => {
      cmdSell(['1', '16']);

      const output = consoleOutputs.join(' ');
      assert.ok(output.includes('Low stock alert'));
    });

    it('should throw error for insufficient stock', () => {
      assert.throws(() => cmdSell(['1', '25']), {
        message: /Insufficient stock/,
      });
    });

    it('should throw error for zero quantity', () => {
      assert.throws(() => cmdSell(['1', '0']), {
        message: /must be greater than 0/,
      });
    });

    it('should throw error for missing arguments', () => {
      assert.throws(() => cmdSell([]), { message: /Usage:/ });
      assert.throws(() => cmdSell(['1']), { message: /Usage:/ });
    });

    it('should throw error for non-existent product', () => {
      assert.throws(() => cmdSell(['999', '5']), { message: /not found/ });
    });
  });

  describe('cmdRestock', () => {
    beforeEach(() => {
      cmdAdd(['Product', '10', '5']);
    });

    it('should increase product quantity', () => {
      cmdRestock(['1', '10']);

      const actualInventoryFile = inventoryFile;
      const content = fs.readFileSync(actualInventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;

      assert.strictEqual(data.products[0]?.quantity, 15);
      assert.ok(consoleOutputs.some(output => output.includes('Restocked')));
    });

    it('should throw error for zero quantity', () => {
      assert.throws(() => cmdRestock(['1', '0']), {
        message: /must be greater than 0/,
      });
    });

    it('should throw error for missing arguments', () => {
      assert.throws(() => cmdRestock([]), { message: /Usage:/ });
      assert.throws(() => cmdRestock(['1']), { message: /Usage:/ });
    });

    it('should throw error for non-existent product', () => {
      assert.throws(() => cmdRestock(['999', '10']), { message: /not found/ });
    });
  });

  describe('cmdSearch', () => {
    beforeEach(() => {
      cmdAdd(['Wireless Mouse', '25', '10']);
      cmdAdd(['Bluetooth Keyboard', '50', '15']);
      cmdAdd(['USB-C Hub', '35', '20']);
    });

    it('should find products by name', () => {
      cmdSearch(['Mouse']);

      assert.ok(consoleOutputs.length > 0);
      const output = consoleOutputs.join(' ');
      assert.ok(output.includes('Mouse'));
      assert.ok(output.includes('result'));
    });

    it('should be case-insensitive', () => {
      cmdSearch(['mouse']);

      const output = consoleOutputs.join(' ');
      assert.ok(output.includes('Wireless Mouse'));
    });

    it('should find partial matches', () => {
      cmdSearch(['Wire']);

      const output = consoleOutputs.join(' ');
      assert.ok(output.includes('Wireless Mouse'));
    });

    it('should handle no results', () => {
      cmdSearch(['NonExistent']);

      const output = consoleOutputs.join(' ');
      assert.ok(output.includes('0 result'));
    });

    it('should throw error for empty query', () => {
      assert.throws(() => cmdSearch(['']), {
        message: /Search query cannot be empty/,
      });
    });

    it('should throw error for missing query', () => {
      assert.throws(() => cmdSearch([]), { message: /Usage:/ });
    });

    it('should handle whitespace-only query', () => {
      assert.throws(() => cmdSearch(['   ']), {
        message: /Search query cannot be empty/,
      });
    });
  });

  describe('Integration scenarios', () => {
    it('should handle complete product lifecycle', () => {
      // Add
      cmdAdd(['Product', '10', '5']);
      assert.ok(
        consoleOutputs.some(output => output.includes('added successfully')),
      );

      // Update
      cmdUpdate(['1', '--price', '20']);
      assert.ok(consoleOutputs.some(output => output.includes('updated')));

      // Sell
      cmdSell(['1', '2']);
      assert.ok(consoleOutputs.some(output => output.includes('Sold')));

      // Restock
      cmdRestock(['1', '10']);
      assert.ok(consoleOutputs.some(output => output.includes('Restocked')));

      // List
      cmdList([]);

      // Delete
      cmdDelete(['1']);
      assert.ok(consoleOutputs.some(output => output.includes('Deleted')));
    });
  });
});
