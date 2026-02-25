import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import path from 'path';

// Set environment variables BEFORE importing modules that use constants
const inventoryFile = path.join(process.cwd(), 'inventory-store.test.json');
const lockFile = path.join(process.cwd(), 'inventory-store.test.lock');
process.env.INVENTORY_FILE_PATH = inventoryFile;
process.env.LOCK_FILE_PATH = lockFile;

import { withLock, withReadLock, releaseLock } from '../store.js';
import { DEFAULT_INVENTORY } from '../constants.js';
import type { InventoryData } from '../types.js';
import { cleanupTestArtifacts } from './setup';

describe('Store', () => {
  beforeEach(() => {
    // Disable NO_LOCK for tests so locking is tested
    delete process.env.NO_LOCK;

    // Clean up inventory files from previous tests
    cleanupTestArtifacts();
  });

  afterEach(() => {
    mock.restoreAll();

    // Clean up inventory files
    cleanupTestArtifacts();
  });

  describe('Inventory file initialization', () => {
    it('should create inventory file with default structure if not exists', () => {
      assert.strictEqual(fs.existsSync(inventoryFile), false);

      withLock(() => {
        // File should be created
        assert.strictEqual(fs.existsSync(inventoryFile), true);

        const content = fs.readFileSync(inventoryFile, 'utf8');
        const data = JSON.parse(content) as InventoryData;
        assert.strictEqual(data.lastId, 0);
        assert.deepStrictEqual(data.products, []);
      });
    });

    it('should read existing inventory file', () => {
      const testData: InventoryData = {
        lastId: 5,
        products: [
          {
            id: 1,
            name: 'Test Product',
            price: 10,
            quantity: 5,
            createdAt: '2024-01-15T10:00:00.000Z',
            updatedAt: '2024-01-15T10:00:00.000Z',
          },
        ],
      };
      fs.writeFileSync(inventoryFile, JSON.stringify(testData, null, 2));

      withLock(data => {
        assert.strictEqual(data.lastId, 5);
        assert.strictEqual(data.products.length, 1);
        assert.strictEqual(data.products[0]?.name, 'Test Product');
      });
    });
  });

  describe('withLock', () => {
    it('should read and write inventory data', () => {
      withLock(data => {
        data.lastId = 1;
        data.products.push({
          id: 1,
          name: 'New Product',
          price: 25.99,
          quantity: 10,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        });
      });

      // Verify data was persisted
      const content = fs.readFileSync(inventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;
      assert.strictEqual(data.lastId, 1);
      assert.strictEqual(data.products.length, 1);
    });

    it('should return callback result', () => {
      const result = withLock(data => {
        data.lastId = 5;
        return data.lastId;
      });

      assert.strictEqual(result, 5);
    });

    it('should release lock even on error', () => {
      assert.strictEqual(fs.existsSync(lockFile), false);

      try {
        withLock(() => {
          throw new Error('Test error');
        });
        assert.fail('Expected error to be thrown');
      } catch (error) {
        assert.strictEqual((error as Error).message, 'Test error');
      }

      // Lock should be released
      assert.strictEqual(fs.existsSync(lockFile), false);
    });

    it('should not write data if callback throws', () => {
      const initialData = { ...DEFAULT_INVENTORY };
      fs.writeFileSync(inventoryFile, JSON.stringify(initialData, null, 2));

      try {
        withLock(data => {
          data.lastId = 999;
          throw new Error('Rollback test');
        });
        assert.fail('Expected error to be thrown');
      } catch (error) {
        assert.strictEqual((error as Error).message, 'Rollback test');
      }

      // Data should not be changed
      const content = fs.readFileSync(inventoryFile, 'utf8');
      const data = JSON.parse(content) as InventoryData;
      assert.strictEqual(data.lastId, 0);
    });
  });

  describe('withReadLock', () => {
    it('should read inventory without writing', () => {
      const testData: InventoryData = {
        lastId: 3,
        products: [
          {
            id: 1,
            name: 'Product 1',
            price: 10,
            quantity: 5,
            createdAt: '2024-01-15T10:00:00.000Z',
            updatedAt: '2024-01-15T10:00:00.000Z',
          },
        ],
      };
      fs.writeFileSync(inventoryFile, JSON.stringify(testData, null, 2));

      const result = withReadLock(data => {
        assert.strictEqual(data.lastId, 3);
        return data.products.length;
      });

      assert.strictEqual(result, 1);
    });

    it('should release lock after read', () => {
      withReadLock(() => {
        assert.strictEqual(fs.existsSync(lockFile), true);
      });

      // Lock should be released
      assert.strictEqual(fs.existsSync(lockFile), false);
    });

    it('should return callback result', () => {
      const testData: InventoryData = {
        lastId: 10,
        products: [],
      };
      fs.writeFileSync(inventoryFile, JSON.stringify(testData, null, 2));

      const result = withReadLock(data => data.lastId * 2);
      assert.strictEqual(result, 20);
    });
  });

  describe('Data migration', () => {
    it('should migrate nextId to lastId', () => {
      // Legacy format with nextId
      const legacyData = {
        nextId: 6,
        products: [],
      };
      fs.writeFileSync(inventoryFile, JSON.stringify(legacyData, null, 2));

      withLock(data => {
        assert.strictEqual(data.lastId, 5); // nextId - 1
      });

      // Verify migration persisted
      const content = fs.readFileSync(inventoryFile, 'utf8');
      const data = JSON.parse(content);
      assert.strictEqual(data.lastId, 5);
      assert.strictEqual(data.nextId, undefined);
    });

    it('should handle malformed JSON gracefully', () => {
      fs.writeFileSync(inventoryFile, '{invalid json}', 'utf8');

      assert.throws(() => withLock(() => {}), /invalid JSON\. Fix or delete/);
    });

    it('should handle missing products array', () => {
      fs.writeFileSync(inventoryFile, JSON.stringify({ lastId: 5 }), 'utf8');

      withLock(data => {
        assert.strictEqual(Array.isArray(data.products), true);
        assert.deepStrictEqual(data.products, []);
      });
    });

    it('should handle missing lastId', () => {
      fs.writeFileSync(inventoryFile, JSON.stringify({ products: [] }), 'utf8');

      withLock(data => {
        assert.strictEqual(typeof data.lastId, 'number');
        assert.strictEqual(data.lastId, 0);
      });
    });
  });

  describe('Lock file', () => {
    it('should create lock file during operation', () => {
      withLock(() => {
        assert.strictEqual(fs.existsSync(lockFile), true);
      });

      // Lock should be released after withLock completes
      assert.strictEqual(fs.existsSync(lockFile), false);
    });

    it('should store PID and timestamp in lock file', () => {
      withLock(() => {
        const lockContent = fs.readFileSync(lockFile, 'utf8');
        const lockData = JSON.parse(lockContent);
        assert.strictEqual(lockData.pid, process.pid);
        assert.strictEqual(typeof lockData.ts, 'number');
      });
    });
  });

  describe('releaseLock', () => {
    it('should remove lock file', () => {
      // Create a lock file manually
      fs.writeFileSync(
        lockFile,
        JSON.stringify({ pid: process.pid, ts: Date.now() }),
      );

      assert.strictEqual(fs.existsSync(lockFile), true);
      releaseLock();
      assert.strictEqual(fs.existsSync(lockFile), false);
    });

    it('should not throw if lock file does not exist', () => {
      assert.doesNotThrow(() => releaseLock());
    });

    it('should throw error for other filesystem errors', () => {
      // Mock fs.unlinkSync to throw a non-ENOENT error
      const originalUnlinkSync = fs.unlinkSync;
      mock.method(fs, 'unlinkSync', (path: fs.PathLike) => {
        if (path.toString().endsWith('inventory-store.test.lock')) {
          const err: NodeJS.ErrnoException = new Error('Permission denied');
          err.code = 'EACCES';
          throw err;
        }
        return originalUnlinkSync(path);
      });

      // Create a lock file
      fs.writeFileSync(
        lockFile,
        JSON.stringify({ pid: process.pid, ts: Date.now() }),
      );

      assert.throws(() => releaseLock(), /Failed to release lock/);

      mock.restoreAll();
    });
  });

  describe('Concurrent access', () => {
    it('should handle sequential operations correctly', () => {
      withLock(data => {
        data.lastId = 1;
        data.products.push({
          id: 1,
          name: 'Product 1',
          price: 10,
          quantity: 5,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        });
      });

      withLock(data => {
        data.lastId = 2;
        data.products.push({
          id: 2,
          name: 'Product 2',
          price: 20,
          quantity: 10,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z',
        });
      });

      withReadLock(data => {
        assert.strictEqual(data.lastId, 2);
        assert.strictEqual(data.products.length, 2);
      });
    });

    it('should handle stale lock files', () => {
      // Create a stale lock file (older than LOCK_STALE_MS)
      const staleLock = {
        pid: 12345,
        ts: Date.now() - 15000, // 15 seconds ago (older than LOCK_STALE_MS=10000)
      };
      fs.writeFileSync(lockFile, JSON.stringify(staleLock));

      // Should be able to acquire lock despite existing stale file
      withLock(() => {
        assert.strictEqual(fs.existsSync(lockFile), true);
      });

      // Lock should be properly released
      assert.strictEqual(fs.existsSync(lockFile), false);
    });

    it('should handle unexpected lock acquisition errors', () => {
      // Mock fs.openSync to throw a non-EEXIST error
      const originalOpenSync = fs.openSync;
      mock.method(fs, 'openSync', (path: fs.PathLike, flags: string) => {
        if (
          typeof path === 'string' &&
          path.endsWith('inventory-store.test.lock') &&
          flags === 'wx'
        ) {
          const err: NodeJS.ErrnoException = new Error('Device not ready');
          err.code = 'ENODEV';
          throw err;
        }
        return originalOpenSync(path, flags);
      });

      assert.throws(() => withLock(() => {}), /Unexpected lock error/);

      mock.restoreAll();
    });

    it('should handle lock file vanishing between checks', () => {
      // Create and immediately remove lock file to simulate race condition
      let callCount = 0;
      const originalWriteSync = fs.writeSync;

      mock.method(
        fs,
        'writeSync',
        (
          fd: number,
          ...args: [string | ArrayBufferView, number?, number?, number?]
        ) => {
          const data = args[0];
          if (callCount === 0) {
            callCount++;
            // First call succeeds
            return originalWriteSync(fd, data as string);
          } else {
            // Simulate file vanishing on retry
            const err: NodeJS.ErrnoException = new Error('File vanished');
            err.code = 'ENOENT';
            throw err;
          }
        },
      );

      // This test simulates the edge case where the lock file disappears
      // The implementation should retry and eventually succeed
      withLock(() => {
        // If we get here, the lock was acquired after retries
      });

      mock.restoreAll();
    });
  });
});
