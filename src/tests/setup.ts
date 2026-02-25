/**
 * Global test setup
 *
 * This file configures the test environment before any tests run.
 * Import this at the beginning of test files that need file system access.
 */

import fs from 'fs';
import { getInventoryFile, getLockFile } from '../constants.js';

/**
 * Clean up test artifacts before running tests
 */
export function cleanupTestArtifacts(): void {
  const inventoryFile = getInventoryFile();
  const lockFile = getLockFile();

  try {
    if (fs.existsSync(inventoryFile)) {
      fs.unlinkSync(inventoryFile);
    }
    if (fs.existsSync(lockFile)) {
      fs.unlinkSync(lockFile);
    }
  } catch (error) {
    // Ignore cleanup errors during setup
  }
}

/**
 * Initialize test environment
 * - Ensures NO_LOCK is not set (unless explicitly desired)
 * - Cleans up any leftover test artifacts
 */
export function setupTestEnvironment(): void {
  // Ensure NO_LOCK is not set by default
  // (store tests explicitly delete it, but other tests might inherit it)
  if (process.env.NO_LOCK !== undefined) {
    delete process.env.NO_LOCK;
  }

  // Clean up any artifacts from previous test runs
  cleanupTestArtifacts();
}

/**
 * Check if inventory file exists
 */
export function inventoryFileExists(): boolean {
  return fs.existsSync(getInventoryFile());
}

/**
 * Check if lock file exists
 */
export function lockFileExists(): boolean {
  return fs.existsSync(getLockFile());
}
