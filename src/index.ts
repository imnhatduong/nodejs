#!/usr/bin/env node

// Types
import type { CommandMap } from './types';

// Store
import { releaseLock } from './store';

// Commands
import { cmdAdd } from './commands';

// Utils
import { clr } from './utils';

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
  const handler: CommandMap[string] | undefined = (COMMANDS as CommandMap)[
    command
  ];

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
