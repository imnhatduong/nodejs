/**
 * Node.js Modules Examples
 * Based on Node.js documentation:
 * - CommonJS modules (CJS)
 * - ES Modules (ESM)
 * - Exporting and importing
 * - Built-in modules
 * - Third-party modules
 * - Module interoperability
 */

// ============================================================================
// TOPIC 1: COMMONJS MODULES (CJS)
// ============================================================================

/**
 * Example 1: Understanding CommonJS Module System
 * CommonJS is the original module system in Node.js
 *
 * In CommonJS:
 * - Use require() to import modules
 * - Use module.exports or exports to export values
 * - Files are treated as CommonJS by default (unless package.json has "type": "module")
 */

// This file demonstrates CommonJS syntax examples
// Note: Since this project uses "type": "module" in package.json,
// these examples are shown as comments for demonstration purposes

/*
// ===== COMMONJS: Exporting Examples =====

// utils.js - Exporting a single value
module.exports = function myFunction() {
  return 'Hello from CommonJS';
};

// math.js - Exporting multiple values
module.exports = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  PI: 3.14159
};

// person.js - Using exports shorthand
exports.name = 'John';
exports.age = 30;
exports.greet = function() {
  console.log(`Hello, I'm ${this.name}`);
};

// ===== COMMONJS: Importing Examples =====

// main.js - Importing the modules above
const myFunction = require('./utils');
const math = require('./math');
const person = require('./person');

console.log(myFunction()); // "Hello from CommonJS"
console.log(math.add(5, 3)); // 8
console.log(person.name); // "John"

// ===== COMMONJS: Built-in Modules =====

const fs = require('fs');
const path = require('path');
const http = require('http');

// Read a file synchronously
const content = fs.readFileSync('example.txt', 'utf8');
console.log(content);

// Join path segments
const fullPath = path.join('folder', 'file.txt');
console.log(fullPath);

// ===== COMMONJS: Third-party Modules =====

// npm install lodash
const _ = require('lodash');

const numbers = [1, 2, 3, 4, 5];
const sum = _.sum(numbers);
console.log('Sum:', sum);

// ===== COMMONJS: Conditional Exports =====

// utils.js - Export different things based on conditions
if (process.env.NODE_ENV === 'production') {
  module.exports = require('./prod-utils');
} else {
  module.exports = require('./dev-utils');
}
*/

// ============================================================================
// TOPIC 2: ES MODULES (ESM)
// ============================================================================

/**
 * Example 2: Understanding ES Modules
 * ES Modules (ESM) is the modern JavaScript standard for modules
 *
 * In ESM:
 * - Use import to import modules
 * - Use export to export values
 * - Files must have .mjs extension OR package.json must have "type": "module"
 * - Static imports (analyzed at compile time)
 * - Top-level await is supported
 */

// ===== ESM: Named Exports =====

// Export individual values (export declarations)
export const PI = 3.14159;

export function greet(name: string): string {
  return `Hello, ${name}!`;
}

export class Calculator {
  add(a: number, b: number): number {
    return a + b;
  }

  subtract(a: number, b: number): number {
    return a - b;
  }

  multiply(a: number, b: number): number {
    return a * b;
  }

  divide(a: number, b: number): number {
    if (b === 0) {
      throw new Error("Cannot divide by zero");
    }
    return a / b;
  }
}

// Export list (can export multiple items at once)
const VERSION = "1.0.0";
const AUTHOR = "Node.js Training";

export { VERSION, AUTHOR };

// Export with renaming
export { VERSION as version, AUTHOR as author };

// ===== ESM: Default Export =====

// Default export (one per module)
export default function createLogger() {
  const logs: string[] = [];

  return {
    log(message: string) {
      logs.push(`[LOG]: ${message}`);
      console.log(`[LOG]: ${message}`);
    },
    error(message: string) {
      logs.push(`[ERROR]: ${message}`);
      console.error(`[ERROR]: ${message}`);
    },
    getLogs() {
      return [...logs];
    },
  };
}

// Can also export classes as default
// export default class UserService { ... }
// export default { PI: 3.14, E: 2.71 };

// ===== ESM: Exporting from Other Modules =====

// Re-export everything from another module
// export * from './utils';

// Re-export with renaming
// export { myFunction as renamedFunction } from './utils';

// Re-export default as named export
// export { default as Logger } from './logger';

// Re-export default as default
// export { default } from './logger';

// ============================================================================
// TOPIC 3: IMPORTING MODULES (ESM)
// ============================================================================

/**
 * Example 3: Importing Named Exports
 */
import * as fs from "node:fs";
import * as path from "node:path";
// Note: The above imports from the current file (this file) for demonstration

function demoNamedImports() {
  // Import specific named exports
  const message = greet("World");
  console.log(message);

  // Import multiple named exports
  // import { PI, VERSION, AUTHOR } from './constants';

  // Import with renaming
  // import { greet as sayHello } from './greetings';
}

/**
 * Example 4: Importing Default Exports
 */
function demoDefaultImports() {
  // Import default export
  // import createLogger from './logger';
  // const logger = createLogger();
  // logger.log('Default import example');
  // Import named and default exports together
  // import createLogger, { logLevel } from './logger';
}

/**
 * Example 5: Importing Everything as Namespace
 */
function demoNamespaceImport() {
  // Import all exports as an object
  // import * as math from './math';
  // import * as fs from 'node:fs';

  // Use: math.add(5, 3), math.PI, etc.
  // Use: fs.readFileSync, fs.writeFile, etc.

  console.log("fs module:", typeof fs.readFile);
}

/**
 * Example 6: Importing Built-in Modules
 * Use 'node:' prefix for clarity (recommended in modern Node.js)
 */
function demoBuiltInImports() {
  // Modern approach with 'node:' prefix (Node 20+)
  import * as fs from "node:fs";
  import * as http from "node:http";
  import * as path from "node:path";
  import * as url from "node:url";

  // Traditional approach (still valid)
  // import fs from 'fs';
  // import http from 'http';
  // import path from 'path';

  console.log("Built-in modules loaded");
}

/**
 * Example 7: Dynamic Imports
 * Import modules on-demand (useful for code splitting)
 */
async function dynamicImportDemo() {
  // Dynamic import returns a Promise
  // Useful for conditional imports or lazy loading

  const moduleName = "node:path";

  // Conditionally import
  if (true) {
    const pathModule = await import(moduleName);
    console.log("Dynamic import:", pathModule.join("a", "b"));
  }

  // Dynamic import for lazy loading
  // const heavyModule = await import('./heavy-computation');
  // const result = heavyModule.processData(data);
}

/**
 * Example 8: Top-level Await
 * Available in ES modules (not in CommonJS)
 */
async function topLevelAwaitDemo() {
  // Can use await at the top level in ESM
  const data = await fsPromises.readFile("example.txt", "utf8");
  console.log("Data read with top-level await:", data);
}

// ============================================================================
// TOPIC 4: MODULE EXPORT PATTERNS
// ============================================================================

/**
 * Example 9: Exporting Multiple Functions
 */
function add(a: number, b: number): number {
  return a + b;
}

function subtract(a: number, b: number): number {
  return a - b;
}

function multiply(a: number, b: number): number {
  return a * b;
}

function divide(a: number, b: number): number {
  return a / b;
}

// Export all at once
export { add, subtract, multiply, divide };

/**
 * Example 10: Exporting Classes
 */
export class User {
  private _name: string;
  private _email: string;

  constructor(name: string, email: string) {
    this._name = name;
    this._email = email;
  }

  get name(): string {
    return this._name;
  }

  get email(): string {
    return this._email;
  }

  toJSON() {
    return {
      name: this._name,
      email: this._email,
    };
  }
}

export class Admin extends User {
  private _permissions: string[];

  constructor(name: string, email: string, permissions: string[]) {
    super(name, email);
    this._permissions = permissions;
  }

  get permissions(): string[] {
    return [...this._permissions];
  }

  hasPermission(permission: string): boolean {
    return this._permissions.includes(permission);
  }
}

/**
 * Example 11: Exporting Constants and Config
 */
export const API_URL = "https://api.example.com";
export const API_VERSION = "v1";
export const MAX_RETRIES = 3;
export const TIMEOUT = 5000;

export const config = {
  apiUrl: API_URL,
  apiVersion: API_VERSION,
  maxRetries: MAX_RETRIES,
  timeout: TIMEOUT,
};

/**
 * Example 12: Exporting Objects and Factories
 */
export const databaseConfig = {
  host: "localhost",
  port: 5432,
  database: "myapp",
  user: "admin",
  password: "secret",
};

export function createDatabase(config: typeof databaseConfig) {
  let connected = false;

  return {
    connect() {
      console.log(`Connecting to ${config.host}:${config.port}`);
      connected = true;
    },
    disconnect() {
      console.log("Disconnecting...");
      connected = false;
    },
    isConnected() {
      return connected;
    },
    query(sql: string) {
      if (!connected) {
        throw new Error("Database not connected");
      }
      console.log(`Executing query: ${sql}`);
      return [];
    },
  };
}

// ============================================================================
// TOPIC 5: MODULE INTEROPERABILITY (CJS ↔ ESM)
// ============================================================================

/**
 * Example 13: Importing CommonJS in ES Modules
 * ESM can import CommonJS modules (with some nuances)
 */

// When importing CommonJS in ESM:
// - CommonJS module.exports becomes the default export
// - Named exports from CommonJS are NOT available
// - Use namespace import or default import

// Example: If 'lodash' is a CommonJS module:
import _ from "lodash";
// OR
// import * as lodash from "lodash";

function importCommonJS() {
  // Works: default import
  const numbers = [1, 2, 3, 4, 5];
  const sum = _.sum(numbers);
  console.log("Sum:", sum);
}

/**
 * Example 14: Exporting for Both CJS and ESM (Conditional Exports)
 * Using package.json exports field for dual-mode packages
 */

/*
// package.json configuration for dual-mode packages:

{
  "name": "my-package",
  "version": "1.0.0",
  "type": "module",
  "exports": {
    "import": "./index.mjs",
    "require": "./index.cjs"
  },
  // OR for conditional exports based on environment
  "exports": {
    ".": {
      "import": "./index.mjs",
      "require": "./index.cjs",
      "default": "./index.mjs"
    },
    "./utils": {
      "import": "./utils.mjs",
      "require": "./utils.cjs"
    }
  }
}
*/

/**
 * Example 15: Detecting Module System
 * Check if running in ESM or CommonJS
 */
function detectModuleSystem() {
  // In ESM, import.meta.url is available
  // In CommonJS, __filename and __dirname are available

  // This code is in ESM (package.json has "type": "module")
  console.log("Running as ES Module");

  // For compatibility in ESM, use:
  const __filename = import.meta.url.replace("file://", "");
  const __dirname = path.dirname(__filename);

  console.log("__filename:", __filename);
  console.log("__dirname:", __dirname);
}

/**
 * Example 16: Creating __dirname and __filename in ESM
 * These globals don't exist in ESM, so we need to create them
 */
function createFileURLMeta() {
  // Get current file URL
  const fileUrl = import.meta.url;
  console.log("import.meta.url:", fileUrl);

  // Convert to file path
  const filePath = url.fileURLToPath(fileUrl);
  console.log("File path:", filePath);

  // Get directory name
  const dirPath = path.dirname(filePath);
  console.log("Directory path:", dirPath);

  return { fileUrl, filePath, dirPath };
}

// ============================================================================
// TOPIC 6: ADVANCED MODULE PATTERNS
// ============================================================================

/**
 * Example 17: Circular Dependencies
 * Handling when Module A imports Module B, and Module B imports Module A
 */

// a.ts
// import { b } from './b';
// export const a = 'A';
// export function useB() {
//   return b();
// }

// b.ts
// import { a } from './a';
// export const b = 'B';
// export function useA() {
//   return a;
// }

// main.ts
// import { a, useB } from './a';
// import { b, useA } from './b';

/**
 * Example 18: Module Side Effects
 * Some modules execute code when imported (side effects)
 */
export let moduleInitialized = false;

// This runs when module is imported
console.log("module.ts is being imported!");
moduleInitialized = true;

/**
 * Example 19: Lazy Initialization
 * Don't execute expensive operations until actually needed
 */
let expensiveValue: number | null = null;

function getExpensiveValue(): number {
  if (expensiveValue === null) {
    console.log("Computing expensive value...");
    expensiveValue = Math.sqrt(123456789);
  }
  return expensiveValue;
}

/**
 * Example 20: Singleton Pattern with Modules
 * Modules are cached after first import, perfect for singletons
 */
class DatabaseConnection {
  private connected: boolean = false;

  connect() {
    if (!this.connected) {
      console.log("Connecting to database...");
      this.connected = true;
    }
  }

  disconnect() {
    if (this.connected) {
      console.log("Disconnecting from database...");
      this.connected = false;
    }
  }

  isConnected() {
    return this.connected;
  }
}

// Export a singleton instance
export const dbConnection = new DatabaseConnection();

/**
 * Example 21: Module Composition
 * Combine multiple modules into one convenient interface
 */
// import * as stringUtils from "./string-utils"; // hypothetical
// import * as arrayUtils from "./array-utils"; // hypothetical
// import * as numberUtils from "./number-utils"; // hypothetical

// // Re-export everything as a unified utils package
// export { stringUtils, arrayUtils, numberUtils };

/**
 * Example 22: Path Mapping and Module Resolution
 * Node.js module resolution algorithm
 */
function moduleResolutionDemo() {
  // 1. Relative imports start with './' or '../'
  // import { foo } from './local-file';
  // import { bar } from '../sibling/file';
  // 2. Absolute imports (node_modules or built-in)
  // import fs from 'node:fs';
  // import lodash from 'lodash';
  // 3. File extensions
  // - .mjs forces ESM
  // - .cjs forces CommonJS
  // - .js uses package.json "type" field
  // 4. Index files
  // import { something } from './folder';
  // Resolves to: ./folder/index.js (or .mjs, .cjs)
  // 5. Subpath imports (package.json exports)
  // import { Button } from 'my-ui-library/components';
}

// ============================================================================
// TOPIC 7: PRACTICAL MODULE EXAMPLES
// ============================================================================

/**
 * Example 23: Logger Module (ESM)
 * Practical example of a logger module
 */

// logger.ts (separate file in real project)

enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private level: LogLevel = LogLevel.INFO;
  private logs: Array<{ level: string; message: string; timestamp: Date }> = [];

  setLevel(level: LogLevel) {
    this.level = level;
  }

  private log(level: LogLevel, levelName: string, message: string) {
    if (level < this.level) {
      return;
    }

    const entry = {
      level: levelName,
      message,
      timestamp: new Date(),
    };

    this.logs.push(entry);
    console.log(`[${entry.timestamp.toISOString()}] [${levelName}] ${message}`);
  }

  debug(message: string) {
    this.log(LogLevel.DEBUG, "DEBUG", message);
  }

  info(message: string) {
    this.log(LogLevel.INFO, "INFO", message);
  }

  warn(message: string) {
    this.log(LogLevel.WARN, "WARN", message);
  }

  error(message: string) {
    this.log(LogLevel.ERROR, "ERROR", message);
  }

  getLogs() {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
  }
}

// Export singleton instance
export const logger = new Logger();

// Export class for custom instances
export { Logger, LogLevel };

/**
 * Example 24: Configuration Module
 * Centralized configuration management
 */
export const appConfig = {
  environment:
    (process.env.NODE_ENV as "development" | "production") || "development",

  database: {
    host: process.env.DB_HOST || "localhost",
    port: Number.parseInt(process.env.DB_PORT || "5432"),
    name: process.env.DB_NAME || "myapp",
  },

  api: {
    port: Number.parseInt(process.env.API_PORT || "3000"),
    cors: process.env.API_CORS === "true",
  },

  isDevelopment() {
    return this.environment === "development";
  },

  isProduction() {
    return this.environment === "production";
  },

  getConfig() {
    return {
      environment: this.environment,
      database: { ...this.database },
      api: { ...this.api },
    };
  },
};

/**
 * Example 25: API Client Module
 * Encapsulated API communication
 */
export class ApiClient {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl: string, timeout = 5000) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
  }

  async get(endpoint: string) {
    const url = `${this.baseUrl}${endpoint}`;
    console.log(`GET ${url}`);
    // In real implementation: return fetch(url);
    return { data: null };
  }

  async post(endpoint: string, data: unknown) {
    const url = `${this.baseUrl}${endpoint}`;
    console.log(`POST ${url}`, data);
    // In real implementation: return fetch(url, { method: 'POST', body: JSON.stringify(data) });
    return { data: null };
  }

  async put(endpoint: string, data: unknown) {
    const url = `${this.baseUrl}${endpoint}`;
    console.log(`PUT ${url}`, data);
    return { data: null };
  }

  async delete(endpoint: string) {
    const url = `${this.baseUrl}${endpoint}`;
    console.log(`DELETE ${url}`);
    return { data: null };
  }
}

// ============================================================================
// EXPORT FUNCTIONS FOR TESTING
// ============================================================================

export {
  // Import demos
  demoNamedImports,
  demoDefaultImports,
  demoNamespaceImport,
  demoBuiltInImports,
  dynamicImportDemo,
  topLevelAwaitDemo,
  // Interoperability
  importCommonJS,
  detectModuleSystem,
  createFileURLMeta,
  // Advanced patterns
  getExpensiveValue,
  moduleResolutionDemo,
};

// ============================================================================
// DEMO: RUN EXAMPLES
// ============================================================================

if (import.meta.url === `file://${process.argv[1]}`) {
  // Uncomment the example you want to run:

  // Import demos
  // demoNamedImports();
  // demoDefaultImports();
  // demoNamespaceImport();
  // demoBuiltInImports();
  // dynamicImportDemo();
  // topLevelAwaitDemo();

  // Interoperability
  // importCommonJS();
  // detectModuleSystem();
  // createFileURLMeta();

  // Advanced patterns
  // getExpensiveValue();
  // moduleResolutionDemo();

  console.log("Uncomment an example function to run it!");
}
