import { ANSI } from './constants.js';
import type { ColorName, DisplayProductKey, ProductRow } from './types.js';

/** Wraps text in an ANSI color, then resets. */
export function clr(color: ColorName, text: string | number): string {
  return `${ANSI[color]}${text}${ANSI.reset}`;
}

export function parsePrice(raw: string): number {
  const price = parseFloat(raw);
  if (!isFinite(price) || price < 0) {
    throw new Error(
      `Invalid price "${raw}". Must be a non-negative number (e.g. 25.99).`,
    );
  }
  return Math.round(price * 100) / 100;
}

export function parseQuantity(raw: string): number {
  const qty = Number(raw);
  if (!Number.isInteger(qty) || qty < 0) {
    throw new Error(
      `Invalid quantity "${raw}". Must be a non-negative integer.`,
    );
  }
  return qty;
}

export function now(): string {
  return new Date().toISOString();
}

function fmtDate(iso: string): string {
  return iso.replace('T', ' ').slice(0, 19);
}

/**
 * Formats a single product field for display.
 *
 * `key` is constrained to DisplayProductKey (an Extract<> alias) so the
 * compiler will catch any attempt to pass a non-displayed field like "id"
 * through a path that shouldn't touch it.
 */
export function fmtField(
  key: DisplayProductKey,
  value: ProductRow[DisplayProductKey],
): string {
  if (key === 'price') return `$${(value as number).toFixed(2)}`;
  if (key === 'createdAt') return fmtDate(value as string);
  if (key === 'updatedAt') return fmtDate(value as string);
  return String(value);
}

export function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(
      `Invalid ID "${raw}". Must be a positive integer (e.g. 1, 2, 3).`,
    );
  }
  return id;
}
