#!/usr/bin/env node

// Constants
import { LOW_STOCK_THRESHOLD } from './constants.js';

// Types
import type { CommandMap } from './types.js';

// Store
import { releaseLock } from './store.js';

// Commands
import {
  cmdAdd,
  cmdDelete,
  cmdList,
  cmdRestock,
  cmdSearch,
  cmdSell,
  cmdUpdate,
} from './commands.js';

// Utils
import { clr } from './utils.js';

function showHelp(): void {
  console.log(`
${clr('bold', '╔══════════════════════════════════════╗')}
${clr('bold', '║        Inventory Management CLI      ║')}
${clr('bold', '╚══════════════════════════════════════╝')}
${clr('gray', 'Track products, stock levels, prices, and sales.')}

${clr('bold', 'USAGE')}
  inventory-cli <command> [arguments]

${clr('bold', 'PRODUCT COMMANDS')}
  ${clr('cyan', 'add')} <n> <price> <qty>
      Add a new product to the catalog.
      ${clr('gray', 'Example: inventory-cli add "Wireless Mouse" 25.99 50')}
  ${clr('cyan', 'update')} <id> [--name <n>] [--price <p>] [--quantity <q>]
      Update product name, price, or quantity.
      ${clr('gray', 'Example: inventory-cli update 1 --name "Bluetooth Mouse" --price 29.99')}
  ${clr('cyan', 'delete')} <id>
      Permanently remove a product.
      ${clr('gray', 'Example: inventory-cli delete 1')}

${clr('bold', 'STOCK COMMANDS')}
  ${clr('cyan', 'sell')} <id> <qty>
      Record a sale — decreases stock. ${clr('yellow', `⚠ warns when qty < ${LOW_STOCK_THRESHOLD}`)}
      ${clr('gray', 'Example: inventory-cli sell 1 5')}
  ${clr('cyan', 'restock')} <id> <qty>
      Add stock — increases quantity.
      ${clr('gray', 'Example: inventory-cli restock 1 20')}

${clr('bold', 'QUERY COMMANDS')}
  ${clr('cyan', 'list')} [--low-stock]
      List all products, or only low-stock items (qty < ${LOW_STOCK_THRESHOLD}).
      ${clr('gray', 'Examples: inventory-cli list  /  inventory-cli list --low-stock')}
  ${clr('cyan', 'search')} <query>
      Search products by name (case-insensitive, partial match).
      ${clr('gray', 'Example: inventory-cli search "mouse"')}

${clr('bold', 'OTHER')}
  ${clr('cyan', 'help')}   Show this help message.

${clr('bold', 'STORAGE')}
  Data  → ${clr('yellow', 'inventory.json')}
  Lock  → ${clr('yellow', 'inventory.lock')}
  (both auto-created in the current working directory)
`);
}

/**
 * CommandMap = Record<string, CommandHandler>
 *
 * Every value must satisfy (args: string[]) => void.
 * showHelp takes no args, so we wrap it in a zero-arg lambda.
 *
 * `satisfies CommandMap` validates the shape without widening the
 * inferred literal type — so COMMANDS["add"] is still typed as
 * typeof cmdAdd rather than just CommandHandler.
 */
const COMMANDS = {
  add: cmdAdd,
  list: cmdList,
  update: cmdUpdate,
  delete: cmdDelete,
  sell: cmdSell,
  restock: cmdRestock,
  search: cmdSearch,
  help: () => showHelp(),
  '--help': () => showHelp(),
  '-h': () => showHelp(),
} satisfies CommandMap;

function main(): void {
  const argv = process.argv.slice(2);
  const command = argv[0];
  const args = argv.slice(1);

  if (!command) {
    console.error(clr('red', '  Error: No command provided.\n'));
    showHelp();
    process.exit(1);
  }

  // Index into CommandMap — may be undefined
  const handler: CommandMap[string] | undefined =
    COMMANDS[command as keyof typeof COMMANDS];

  if (handler === undefined) {
    console.error(clr('red', `  Error: Unknown command "${command}".`));
    console.error(`  Run ${clr('cyan', 'inventory-cli help')} for usage.\n`);
    process.exit(1);
  }

  try {
    handler(args);
  } catch (err: unknown) {
    try {
      releaseLock();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(clr('red', `  Error: ${message}`));
    }
    const message = err instanceof Error ? err.message : String(err);
    console.error(clr('red', `  Error: ${message}`));
    process.exit(1);
  }
}

main();
