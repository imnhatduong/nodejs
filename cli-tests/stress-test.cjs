#!/usr/bin/env node
/**
 *
 * Usage:
 *   node tests/stress-test.js          # 10 workers
 *   node tests/stress-test.js 50       # 50 workers
 *   node tests/stress-test.js 100      # 100 workers
 */
'use strict';

const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const CLI = path.join(__dirname, '..', 'dist', 'index.js');
const CWD = __dirname;
const DB = path.join(CWD, 'inventory.json');
const LOCK = path.join(CWD, 'inventory.lock');

const INITIAL_STOCK = 200;
const N = parseInt(process.argv[2], 10) || 10;

const green = s => `\x1b[32m${s}\x1b[0m`;
const red = s => `\x1b[31m${s}\x1b[0m`;
const bold = s => `\x1b[1m${s}\x1b[0m`;
const gray = s => `\x1b[90m${s}\x1b[0m`;
const cyan = s => `\x1b[36m${s}\x1b[0m`;

function cli(args) {
  return execSync(`node "${CLI}" ${args}`, { cwd: CWD, stdio: 'pipe' })
    .toString()
    .trim();
}

function cleanup() {
  [DB, LOCK].forEach(f => {
    try {
      fs.unlinkSync(f);
    } catch {}
  });
}

function product(id) {
  return JSON.parse(fs.readFileSync(DB, 'utf8')).products.find(
    p => p.id === id,
  );
}

function spawn$(cmdArgs) {
  return new Promise(res => {
    const p = spawn('node', [CLI, ...cmdArgs], { cwd: CWD, stdio: 'pipe' });
    let out = '',
      err = '';
    p.stdout.on('data', d => (out += d));
    p.stderr.on('data', d => (err += d));
    p.on('close', code =>
      res({ code, stdout: out.trim(), stderr: err.trim() }),
    );
  });
}

// ─── Test A: N parallel sells ─────────────────────────────────────────────────

async function testParallelSells(id, startQty, n) {
  const expected = startQty - n;
  console.log(bold(`\n  🧪 Test A: ${n} parallel sell processes`));
  console.log(
    gray(
      `     Initial: ${startQty}  |  Workers: ${n}×sell 1  |  Expected: ${expected}`,
    ),
  );

  const t0 = Date.now();
  const rs = await Promise.all(
    Array.from({ length: n }, () => spawn$(['sell', String(id), '1'])),
  );
  const ms = Date.now() - t0;

  const ok = rs.filter(r => r.code === 0).length;
  const bad = rs.filter(r => r.code !== 0).length;
  const qty = product(id).quantity;
  const pass = qty === expected;

  console.log(
    `\n     Elapsed: ${cyan(ms + 'ms')}  |  OK: ${green(ok)}  |  Failed: ${bad > 0 ? red(bad) : green(0)}`,
  );
  console.log(`     Final qty: ${qty}  (expected ${expected})`);
  console.log(
    '\n  ' +
      (pass
        ? green(bold(`  ✅ PASSED — stock decreased by exactly ${n}`))
        : red(bold(`  ❌ FAILED — off by ${Math.abs(qty - expected)}`))),
  );

  return { pass };
}

// ─── Test B: sell + restock simultaneously ────────────────────────────────────

async function testMixed(id) {
  const start = product(id).quantity;
  const SELLS = 5;
  const RESTOCKS = 3;
  const RESTOCK_QTY = 2;
  const delta = -SELLS + RESTOCKS * RESTOCK_QTY; // +1
  const expected = start + delta;

  console.log(bold('\n  🧪 Test B: Simultaneous Sell + Restock'));
  console.log(
    gray(
      `     Start: ${start}  |  ${SELLS}×sell 1 + ${RESTOCKS}×restock ${RESTOCK_QTY}  |  Expected delta: ${delta >= 0 ? '+' : ''}${delta}  → ${expected}`,
    ),
  );

  const t0 = Date.now();
  await Promise.all([
    ...Array.from({ length: SELLS }, () => spawn$(['sell', String(id), '1'])),
    ...Array.from({ length: RESTOCKS }, () =>
      spawn$(['restock', String(id), String(RESTOCK_QTY)]),
    ),
  ]);
  const ms = Date.now() - t0;
  const qty = product(id).quantity;
  const pass = qty === expected;

  console.log(
    `\n     Elapsed: ${cyan(ms + 'ms')}  |  Final qty: ${qty}  (expected ${expected})`,
  );
  console.log(
    '\n  ' +
      (pass
        ? green(bold('  ✅ PASSED — mixed ops are race-condition-free'))
        : red(bold(`  ❌ FAILED — expected ${expected}, got ${qty}`))),
  );

  return { pass };
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(bold('\n╔══════════════════════════════════════════╗'));
  console.log(bold('║   🔥 Concurrency Stress Test  (pnpm/TS)  ║'));
  console.log(bold('╚══════════════════════════════════════════╝'));
  console.log(gray(`  Workers: ${N}`));

  cleanup();
  cli(`add "Stress Product" 9.99 ${INITIAL_STOCK}`);
  const id = JSON.parse(fs.readFileSync(DB, 'utf8')).products[0].id;

  const a = await testParallelSells(id, INITIAL_STOCK, N);
  const b = await testMixed(id);

  console.log(bold('\n  ─────────────────────────────────────────'));
  console.log(bold('  📊 Summary\n'));
  console.log(`  ${a.pass ? green('✅') : red('❌')}  ${N} parallel sells`);
  console.log(`  ${b.pass ? green('✅') : red('❌')}  Sell + Restock mixed`);
  console.log('');

  const allPass = a.pass && b.pass;
  if (allPass) {
    console.log(green(bold('  All concurrency tests passed! 🎉')));
    console.log(green('  File locking is working correctly.'));
  } else {
    console.log(red(bold('  FAILED — race condition detected!')));
    process.exitCode = 1;
  }
  console.log('');
  cleanup();
}

main().catch(e => {
  console.error(red(e.message));
  cleanup();
  process.exit(1);
});
