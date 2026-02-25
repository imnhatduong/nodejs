#!/usr/bin/env node
/**
 *
 * Tests are run against the compiled dist/ build.
 */
'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const CLI = path.join(__dirname, '..', 'dist', 'index.js');
const CWD = __dirname;
const DB = path.join(CWD, 'inventory.json');
const LOCK = path.join(CWD, 'inventory.lock');

// ─── ANSI ─────────────────────────────────────────────────────────────────────
const green = s => `\x1b[32m${s}\x1b[0m`;
const red = s => `\x1b[31m${s}\x1b[0m`;
const bold = s => `\x1b[1m${s}\x1b[0m`;
const gray = s => `\x1b[90m${s}\x1b[0m`;

// ─── Runner ───────────────────────────────────────────────────────────────────
let passed = 0,
  failed = 0;
const failures = [];

function run(args) {
  try {
    const out = execSync(`node "${CLI}" ${args}`, {
      cwd: CWD,
      stdio: 'pipe',
    }).toString();
    return { code: 0, out: out.trim(), err: '' };
  } catch (e) {
    return {
      code: e.status ?? 1,
      out: (e.stdout ?? '').toString().trim(),
      err: (e.stderr ?? '').toString().trim(),
    };
  }
}

function test(desc, fn) {
  try {
    fn();
    console.log(`  ${green('✓')} ${desc}`);
    passed++;
  } catch (e) {
    console.log(`  ${red('✗')} ${desc}\n    ${red(e.message)}`);
    failed++;
    failures.push({ desc, msg: e.message });
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg ?? 'assertion failed');
}
function assertOk(r, ctx = '') {
  assert(
    r.code === 0,
    `Expected exit 0, got ${r.code}. ${ctx}\nstderr: ${r.err}`,
  );
}
function assertFail(r, ctx = '') {
  assert(r.code !== 0, `Expected non-zero exit. ${ctx}`);
}
function assertHas(hay, needle, msg) {
  assert(
    hay.toLowerCase().includes(needle.toLowerCase()),
    msg ?? `Expected "${needle}" in output:\n${hay}`,
  );
}
function assertLacks(hay, needle, msg) {
  assert(
    !hay.toLowerCase().includes(needle.toLowerCase()),
    msg ?? `"${needle}" should NOT be in output:\n${hay}`,
  );
}
function db() {
  return JSON.parse(fs.readFileSync(DB, 'utf8'));
}
function cleanup() {
  [DB, LOCK].forEach(f => {
    try {
      fs.unlinkSync(f);
    } catch {}
  });
}

// ─── Tests ────────────────────────────────────────────────────────────────────
console.log(bold('\n📋 Manual Feature Test Suite\n'));
cleanup();

// ──File Init ──────────────────────────────────────────────────────
console.log(bold('  File Initialization'));

test('inventory.json auto-created on first command', () => {
  assert(!fs.existsSync(DB));
  run('list');
  assert(fs.existsSync(DB));
});

test('JSON has lastId (number) + products (array)', () => {
  const d = db();
  assert(typeof d.lastId === 'number');
  assert(Array.isArray(d.products));
});

// ──Add ────────────────────────────────────────────────────────────
console.log(bold('\n  Add Product'));

test('add → ID 1', () => {
  const r = run('add "Wireless Mouse" 25.99 50');
  assertOk(r);
  assertHas(r.out, 'ID: 1');
});
test('add → ID 2', () => {
  const r = run('add "Mechanical Keyboard" 89.99 10');
  assertOk(r);
  assertHas(r.out, 'ID: 2');
});
test('add low initial stock (qty 3)', () => {
  const r = run('add "USB-C Hub" 19.99 3');
  assertOk(r);
  assertHas(r.out, 'ID: 3');
});
test('add zero stock', () => {
  const r = run('add "HDMI Cable" 9.99 0');
  assertOk(r);
  assertHas(r.out, 'ID: 4');
});

test('all 6 Product fields present in JSON (NewProduct + generated)', () => {
  // NewProduct = Omit<Product, "id"|"createdAt"|"updatedAt"> — rest are generated
  const p = db().products[0];
  ['id', 'name', 'price', 'quantity', 'createdAt', 'updatedAt'].forEach(k =>
    assert(k in p, `Missing field: ${k}`),
  );
});

test('duplicate name → error', () => {
  assertFail(run('add "Wireless Mouse" 30 10'));
});
test('empty name → error', () => {
  assertFail(run('add "" 10 5'));
});
test('negative price → error', () => {
  const r = run('add "X" -5 10');
  assertFail(r);
  assertHas(r.err, 'price');
});
test('negative qty → error', () => {
  const r = run('add "X" 10 -3');
  assertFail(r);
  assertHas(r.err, 'quantity');
});

// ──List ───────────────────────────────────────────────────────────
console.log(bold('\n  List Products'));

test('list shows all 4 products', () => {
  const r = run('list');
  assertOk(r);
  assertHas(r.out, 'Wireless Mouse');
  assertHas(r.out, '4 total');
});

test('list --low-stock filters qty < 5', () => {
  const r = run('list --low-stock');
  assertOk(r);
  assertHas(r.out, 'USB-C Hub');
  assertHas(r.out, 'HDMI Cable');
  assertLacks(r.out, 'Wireless Mouse', 'Mouse (qty=50) must not appear');
});

test('list --unknown-flag → error', () => {
  assertFail(run('list --bad'));
});

// ──Update ─────────────────────────────────────────────────────────
console.log(bold('\n  Update Product  (UpdatePayload = Partial<Pick<...>>)'));

test('--name only', () => {
  assertOk(run('update 1 --name "Bluetooth Mouse"'));
  assert(db().products[0].name === 'Bluetooth Mouse');
});
test('--price only', () => {
  assertOk(run('update 1 --price 29.99'));
  assert(db().products[0].price === 29.99);
});
test('--quantity only', () => {
  assertOk(run('update 2 --quantity 75'));
  assert(db().products[1].quantity === 75);
});
test('--name + --price together', () => {
  assertOk(run('update 2 --name "Pro Keyboard" --price 99.99'));
  const p = db().products[1];
  assert(p.name === 'Pro Keyboard' && p.price === 99.99);
});

test('no flags → error', () => {
  assertFail(run('update 1'));
});
test('unknown ID → error', () => {
  const r = run('update 999 --name X');
  assertFail(r);
  assertHas(r.err, 'not found');
});
test('rename to duplicate → error', () => {
  const r = run('update 2 --name "Bluetooth Mouse"');
  assertFail(r);
  assertHas(r.err, 'already named');
});

test('updatedAt changes after update', () => {
  const before = db().products[0].updatedAt;
  execSync('sleep 0.05');
  run('update 1 --price 32.00');
  assert(db().products[0].updatedAt > before, 'updatedAt should increase');
});

// ──Sell ───────────────────────────────────────────────────────────
console.log(bold('\n  Sell  (withLock — concurrency critical)'));

test('sell decreases quantity', () => {
  const before = db().products[0].quantity;
  assertOk(run('sell 1 5'));
  assert(db().products[0].quantity === before - 5);
});

test('sell to low-stock prints warning', () => {
  // USB-C Hub qty=3 → sell 1 → qty=2 (< 5)
  const r = run('sell 3 1');
  assertOk(r);
  assertHas(r.out, 'Low stock');
});

test('sell to exactly 0', () => {
  run('restock 4 2');
  assertOk(run('sell 4 2'));
  assert(db().products[3].quantity === 0);
});

test('oversell → error', () => {
  const r = run('sell 1 9999');
  assertFail(r);
  assertHas(r.err, 'Insufficient');
});
test('sell qty=0 → error', () => {
  const r = run('sell 1 0');
  assertFail(r);
  assertHas(r.err, 'greater than 0');
});
test('sell bad ID → error', () => {
  const r = run('sell 999 1');
  assertFail(r);
  assertHas(r.err, 'not found');
});

// ──Restock ────────────────────────────────────────────────────────
console.log(bold('\n  Restock'));

test('restock increases quantity', () => {
  const before = db().products[0].quantity;
  assertOk(run('restock 1 20'));
  assert(db().products[0].quantity === before + 20);
});

test('restock qty=0 → error', () => {
  const r = run('restock 1 0');
  assertFail(r);
  assertHas(r.err, 'greater than 0');
});
test('restock bad ID → error', () => {
  const r = run('restock 999 10');
  assertFail(r);
  assertHas(r.err, 'not found');
});

// ──Search ─────────────────────────────────────────────────────────
console.log(
  bold('\n  Search  (SearchResult = ReadonlyArray<ImmutableProduct>)'),
);

test('partial match', () => {
  const r = run('search "mouse"');
  assertOk(r);
  assertHas(r.out, 'Bluetooth Mouse');
  assertLacks(r.out, 'Keyboard');
});
test('case-insensitive', () => {
  const r = run('search "KEYBOARD"');
  assertOk(r);
  assertHas(r.out, 'Pro Keyboard');
});
test('no results → 0 found', () => {
  const r = run('search "zzz-no-match"');
  assertOk(r);
  assertHas(r.out, '0 result');
});
test('empty query → error', () => {
  assertFail(run('search ""'));
});

// ──Delete ─────────────────────────────────────────────────────────
console.log(bold('\n  Delete'));

test('delete removes from JSON', () => {
  assertOk(run('delete 4'));
  const d = db();
  assert(!d.products.find(p => p.id === 4));
  assert(d.products.length === 3);
});

test('delete unknown ID → error', () => {
  const r = run('delete 4');
  assertFail(r);
  assertHas(r.err, 'not found');
});

// ──CLI edge cases ─────────────────────────────────────────────────
console.log(
  bold('\n  CLI Edge Cases  (CommandMap = Record<string, CommandHandler>)'),
);

test('unknown command → non-zero exit', () => {
  assertFail(run('frobnicate'));
});
test('no command → non-zero exit', () => {
  assertFail(run(''));
});
test('help → exit 0 + USAGE', () => {
  const r = run('help');
  assertOk(r);
  assertHas(r.out, 'USAGE');
});
test('--help flag → exit 0', () => {
  assertOk(run('--help'));
});

// ─── Summary ──────────────────────────────────────────────────────────────────
cleanup();
console.log(`\n${bold('  ─────────────────────────────────')}`);
console.log(
  `  ${bold('Results:')} ${green(`${passed} passed`)}  ${failed > 0 ? red(`${failed} failed`) : gray('0 failed')}`,
);
if (failures.length > 0) {
  console.log(bold(red('\n  Failed:')));
  failures.forEach(f =>
    console.log(`    ${red('✗')} ${f.desc}\n      ${gray(f.msg)}`),
  );
}
console.log('');
if (failed > 0) process.exit(1);
