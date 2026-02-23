#!/usr/bin/env node

import { withLock, withReadLock } from './store';
import type { CommandMap, NewProduct, Product } from './types';

function showHelp(): void {
  console.log('Inventory CLI - Manage your inventory with ease!\n');
}

const COMMANDS = {
  read: () => {
    withReadLock(data => {
      // SearchResult = ReadonlyArray<ImmutableProduct>
      const results = [...data.products];

      const title = `All Products  (${results.length} total)`;

      console.log(title);
    });
  },
  write: () => {
    const incoming: NewProduct = {
      name: 'Sample Product Iphone 15 Pro Max',
      price: 9.99,
      quantity: 100,
    };

    withLock(data => {
      const dupe = data.products.find(
        p => p.name.toLowerCase() === incoming.name.toLowerCase(),
      );
      if (dupe !== undefined) {
        throw new Error(
          `A product named "${incoming.name}" already exists (ID: ${dupe.id}). ` +
            `Use 'update ${dupe.id} --name ...' to rename it.`,
        );
      }

      data.lastId += 1;

      // Spread NewProduct + add the generated fields → complete Product
      const product: Product = {
        ...incoming,
        id: data.lastId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      data.products.push(product);
      console.log(`Product added successfully (ID: ${product.id})`);
    });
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
