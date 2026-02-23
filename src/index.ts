#!/usr/bin/env node

import { readInventory, writeInventory } from './store';
import type { CommandMap } from './types';

function showHelp(): void {
  console.log('Inventory CLI - Manage your inventory with ease!\n');
}

const COMMANDS = {
  read: () => {
    const data = readInventory();
    console.log(JSON.stringify(data, null, 2));
  },
  write: () => {
    const data = readInventory();
    data.lastId += 1;
    data.products.push({
      id: data.lastId,
      name: `Product ${data.lastId}`,
      price: 10 * data.lastId,
      quantity: 100 - 10 * data.lastId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    writeInventory(data);
    console.log(`Added Product ${data.lastId}`);
  },
  help: () => showHelp(),
  '--help': () => showHelp(),
  '-h': () => showHelp(),
} satisfies CommandMap;

function main(): void {
  const argv = process.argv.slice(2);
  const command = argv[0];
  const args = argv.slice(1);

  if (!command) {
    console.error('Error: No command provided.\n');
    showHelp();
    process.exit(1);
  }

  // Index into CommandMap — may be undefined
  const handler: CommandMap[string] | undefined = (COMMANDS as CommandMap)[
    command
  ];

  if (handler === undefined) {
    console.error(`Error: Unknown command "${command}".`);
    console.error(`Run "inventory-cli help" for usage.\n`);
    process.exit(1);
  }

  try {
    handler(args);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Error: ${message}`);
    process.exit(1);
  }
}

main();
