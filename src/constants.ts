import path from 'path';
import type { InventoryData } from './types';

export const INVENTORY_FILE: string = path.join(
  process.cwd(),
  'inventory.json',
);

/**
 * satisfies ensures the literal conforms to InventoryData at compile time
 * without widening its inferred type.
 */
export const DEFAULT_INVENTORY = {
  lastId: 0,
  products: [],
} satisfies InventoryData;

export const LOCK_FILE: string = path.join(process.cwd(), 'inventory.lock');

export const LOCK_TIMEOUT_MS = 10_000;
export const LOCK_RETRY_MS = 50;
export const LOCK_STALE_MS = 10_000;
