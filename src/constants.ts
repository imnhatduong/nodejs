import path from 'path';
import type { ColorName, Column, InventoryData } from './types.js';

export const getInventoryFile = (): string =>
  process.env.INVENTORY_FILE_PATH || path.join(process.cwd(), 'inventory.json');

export const INVENTORY_FILE: string = getInventoryFile();

/**
 * satisfies ensures the literal conforms to InventoryData at compile time
 * without widening its inferred type.
 */
export const DEFAULT_INVENTORY = {
  lastId: 0,
  products: [],
} satisfies InventoryData;

export const getLockFile = (): string =>
  process.env.LOCK_FILE_PATH || path.join(process.cwd(), 'inventory.lock');

export const LOCK_FILE: string = getLockFile();

export const LOCK_TIMEOUT_MS = 10_000;
export const LOCK_RETRY_MS = 50;
export const LOCK_STALE_MS = 10_000;

/**
 * Record<ColorName, string> ensures every ColorName has exactly one
 * escape sequence — no missing keys, no extra keys.
 */
export const ANSI: Record<ColorName, string> = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
};

/**
 * `satisfies Column[]` verifies every element fits Column without
 * widening the array type to Column[] — so index access stays
 * typed to the specific object shape.
 */
export const BASE_COLUMNS = [
  { key: 'id', label: 'ID', width: 4 },
  { key: 'name', label: 'Name', width: 26 },
  { key: 'price', label: 'Price', width: 10 },
  { key: 'quantity', label: 'Qty', width: 5 },
  { key: 'createdAt', label: 'Created At', width: 20 },
  { key: 'updatedAt', label: 'Updated At', width: 20 },
] satisfies Column[];

export const LOW_STOCK_THRESHOLD = 5 as const;
