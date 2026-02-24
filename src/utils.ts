import { ANSI } from './constants';
import { ColorName } from './types';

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
