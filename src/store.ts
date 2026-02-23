/**
 * store.ts — File System & Locking Layer
 */

import fs from 'fs';

import type { InventoryData, LockFileData, Optional } from './types';
import {
  DEFAULT_INVENTORY,
  INVENTORY_FILE,
  LOCK_FILE,
  LOCK_RETRY_MS,
  LOCK_STALE_MS,
  LOCK_TIMEOUT_MS,
} from './constants';

function initInventoryFile(): void {
  if (!fs.existsSync(INVENTORY_FILE)) {
    fs.writeFileSync(
      INVENTORY_FILE,
      JSON.stringify(DEFAULT_INVENTORY, null, 2),
      'utf8',
    );
  }
}

/**
 * Reads, validates, and lightly migrates inventory.json.
 *
 * Uses `Required<InventoryData>` as the assertion target after migration
 * so TypeScript knows every field is populated before we return.
 */
function readInventory(): InventoryData {
  initInventoryFile();

  const raw = fs.readFileSync(INVENTORY_FILE, 'utf8');

  // JSON.parse returns `any`; we widen to a loose record for migration
  let data: Partial<InventoryData> & Record<string, unknown>;
  try {
    data = JSON.parse(raw) as typeof data;
  } catch {
    throw new Error(
      'inventory.json contains invalid JSON. Fix or delete the file and try again.',
    );
  }

  // Migrate legacy format: nextId → lastId
  if ('nextId' in data && !('lastId' in data)) {
    data.lastId = (data['nextId'] as number) - 1;
    delete data['nextId'];
  }

  // Structural guards — ensure the shape is complete
  if (!Array.isArray(data.products)) data.products = [];
  if (typeof data.lastId !== 'number') data.lastId = 0;

  // After guards, we can safely assert Required<InventoryData>
  return data as Required<InventoryData>;
}

function writeInventory(data: InventoryData): void {
  fs.writeFileSync(INVENTORY_FILE, JSON.stringify(data, null, 2), 'utf8');
}

/**
 * Reads the lock file and returns its contents as Partial<LockFileData>.
 *
 * We use Partial<> here because JSON.parse may return a malformed object —
 * any field could be missing or the wrong type. Callers must guard `ts`.
 */
function readLockFile(): Optional<Partial<LockFileData>> {
  try {
    const raw = fs.readFileSync(LOCK_FILE, 'utf8');
    return JSON.parse(raw) as Partial<LockFileData>;
  } catch {
    return undefined;
  }
}

function acquireLock(): void {
  const waitStart = Date.now();

  while (true) {
    try {
      // O_EXCL: atomic exclusive create — only one process succeeds
      const fd = fs.openSync(LOCK_FILE, 'wx');
      const payload: LockFileData = { pid: process.pid, ts: Date.now() };
      fs.writeSync(fd, JSON.stringify(payload));
      fs.closeSync(fd);
      return; // acquired
    } catch (err: unknown) {
      const nodeErr = err as NodeJS.ErrnoException;
      if (nodeErr.code !== 'EEXIST') {
        throw new Error(`Unexpected lock error: ${nodeErr.message}`);
      }

      // Lock exists — check staleness via Partial<LockFileData>
      const lock = readLockFile();
      if (lock !== undefined) {
        const ts = lock.ts; // ts is number | undefined (Partial)
        const age = ts !== undefined ? Date.now() - ts : Infinity;

        if (age > LOCK_STALE_MS) {
          fs.unlinkSync(LOCK_FILE); // stale — force release
          continue;
        }
      } else {
        continue; // file vanished between checks
      }

      if (Date.now() - waitStart > LOCK_TIMEOUT_MS) {
        throw new Error(
          `Could not acquire inventory lock after ${LOCK_TIMEOUT_MS / 1000}s. ` +
            'Delete inventory.lock to reset.',
        );
      }

      Atomics.wait(
        new Int32Array(new SharedArrayBuffer(4)),
        0,
        0,
        LOCK_RETRY_MS,
      );
    }
  }
}

export function releaseLock(): void {
  try {
    fs.unlinkSync(LOCK_FILE);
  } catch (err: unknown) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (nodeErr.code !== 'ENOENT') {
      throw new Error(`Failed to release lock: ${nodeErr.message}`);
    }
  }
}
