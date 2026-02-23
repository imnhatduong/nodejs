/**
 * store.ts — File System & Locking Layer
 */

import fs from 'fs';

import type { InventoryData } from './types';
import { DEFAULT_INVENTORY, INVENTORY_FILE } from './constants';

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

export { readInventory, writeInventory };
