// Constants
import { BASE_COLUMNS } from './constants.js';

// Types
import type { ImmutableProduct, ProductRow, Column } from './types.js';

// Utils
import { clr, fmtField } from './utils.js';

/**
 * Accepts ReadonlyArray<ImmutableProduct> — a doubly-immutable list.
 * Renders a padded, colour-coded table to stdout.
 */
export function renderTable(
  products: ReadonlyArray<ImmutableProduct>,
  lowThreshold = 5,
): void {
  if (products.length === 0) {
    console.log('  ' + clr('gray', '(no products to display)'));
    return;
  }

  // Deep-copy columns so we can mutate `width` without touching the const
  const cols: Column[] = BASE_COLUMNS.map(c => ({ ...c }));

  // Widen Name column to longest actual name (capped at 36)
  const maxName = Math.max(cols[1]!.width, ...products.map(p => p.name.length));
  cols[1]!.width = Math.min(maxName, 36);

  /** Pad to exactly w chars; truncate with "…" if too long. */
  const cell = (raw: string | number, w: number): string => {
    const s = String(raw);
    return s.length <= w ? s.padEnd(w) : s.slice(0, w - 1) + '…';
  };

  // Header
  const divider = cols.map(c => '─'.repeat(c.width)).join('──');
  const header = cols.map(c => clr('bold', cell(c.label, c.width))).join('  ');

  console.log('  ' + header);
  console.log('  ' + clr('gray', divider));

  // Rows
  for (const p of products) {
    const isLow = p.quantity < lowThreshold;

    const row = cols
      .map((col): string => {
        // Pick<Product, DisplayProductKey> ensures p[col.key] is always valid
        const raw = fmtField(col.key, (p as ProductRow)[col.key]);
        const pad = cell(raw, col.width);
        return col.key === 'quantity' && isLow ? clr('yellow', pad) : pad;
      })
      .join('  ');

    console.log('  ' + row + (isLow ? '  ' + clr('yellow', '⚠ LOW') : ''));
  }

  // Footer
  const lowCount = products.filter(p => p.quantity < lowThreshold).length;
  console.log('  ' + clr('gray', divider));
  console.log(
    '  ' +
      clr('gray', `${products.length} product(s)`) +
      '  ' +
      (lowCount > 0
        ? clr('yellow', `${lowCount} low stock`)
        : clr('green', 'all stocked')),
  );
}
