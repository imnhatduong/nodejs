/**
 * Asynchronous Work Examples in Node.js
 * Based on Node.js documentation:
 * - JavaScript Asynchronous Programming and Callbacks
 * - Promises
 * - Async/Await
 * - The Event Loop
 * - Understanding process.nextTick()
 * - Understanding setImmediate()
 */

import * as fs from "node:fs";
import * as fsPromises from "node:fs/promises";

// ============================================================================
// TOPIC 1: JAVASCRIPT ASYNCHRONOUS PROGRAMMING AND CALLBACKS
// ============================================================================

/**
 * Example 1: Synchronous vs Asynchronous
 * Compare blocking vs non-blocking operations
 */
function syncVsAsync() {
  console.log("=== Synchronous ===");
  console.log("Start");

  // Synchronous - blocks execution
  const data = fs.readFileSync("example.txt", "utf8");
  console.log("File read:", data);

  console.log("End");

  console.log("\n=== Asynchronous ===");
  console.log("Start");

  // Asynchronous - doesn't block
  fs.readFile("example.txt", "utf8", (err, data) => {
    if (err) {
      console.error("Error:", err);
      return;
    }
    console.log("File read:", data);
  });

  console.log("End"); // This runs BEFORE file is read!
}

/**
 * Example 2: Basic Callback Pattern
 * Pass a function as an argument to be executed later
 */
function basicCallback(callback: (result: string) => void) {
  console.log("Processing...");

  // Simulate async operation with setTimeout
  setTimeout(() => {
    const result = "Operation completed!";
    callback(result);
  }, 1000);
}

function demoBasicCallback() {
  basicCallback((message) => {
    console.log("Callback received:", message);
  });

  console.log("This runs immediately, before callback");
}

/**
 * Example 3: Error-First Callback Pattern
 * Node.js convention: first parameter is error, second is data
 */
function readFileWithErrorCallback(
  filename: string,
  callback: (err: Error | null, data?: string) => void,
) {
  fs.readFile(filename, "utf8", (err, data) => {
    if (err) {
      callback(err);
      return;
    }
    callback(null, data);
  });
}

function demoErrorFirstCallback() {
  readFileWithErrorCallback("example.txt", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return;
    }
    console.log("File content:", data);
  });
}

/**
 * Example 4: Callback Hell (The Problem)
 * Nested callbacks become hard to read and maintain
 */
function callbackHell() {
  fs.readFile("file1.txt", "utf8", (err1, data1) => {
    if (err1) {
      console.error(err1);
      return;
    }

    fs.readFile("file2.txt", "utf8", (err2, data2) => {
      if (err2) {
        console.error(err2);
        return;
      }

      fs.readFile("file3.txt", "utf8", (err3, data3) => {
        if (err3) {
          console.error(err3);
          return;
        }

        console.log("All files read:", data1, data2, data3);
        // Imagine more nesting...
      });
    });
  });
}

/**
 * Example 5: Avoiding Callback Hell with Named Functions
 * Flatten the callback pyramid by using named functions
 */
function readFile1(err: Error | null, data: string): void {
  if (err) {
    console.error(err);
    return;
  }
  console.log("File 1:", data);
  fs.readFile("file2.txt", "utf8", readFile2);
}

function readFile2(err: Error | null, data: string): void {
  if (err) {
    console.error(err);
    return;
  }
  console.log("File 2:", data);
  fs.readFile("file3.txt", "utf8", readFile3);
}

function readFile3(err: Error | null, data: string): void {
  if (err) {
    console.error(err);
    return;
  }
  console.log("File 3:", data);
  console.log("All files read successfully!");
}

function avoidCallbackHell() {
  fs.readFile("file1.txt", "utf8", readFile1);
}

// ============================================================================
// TOPIC 2: PROMISES
// ============================================================================

/**
 * Example 6: Creating a Basic Promise
 * A Promise represents a value that may not be available yet
 */
function createBasicPromise(): Promise<string> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const success = Math.random() > 0.5;

      if (success) {
        resolve("Operation succeeded!");
      } else {
        reject(new Error("Operation failed!"));
      }
    }, 1000);
  });
}

async function demoBasicPromise() {
  try {
    const result = await createBasicPromise();
    console.log("Result:", result);
  } catch (err) {
    console.error("Error:", err);
  }
}

/**
 * Example 7: Converting Callback to Promise
 * Wrap callback-based APIs in promises
 */
function readFilePromise(filename: string): Promise<string> {
  return new Promise((resolve, reject) => {
    fs.readFile(filename, "utf8", (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(data);
    });
  });
}

async function demoConvertToPromise() {
  try {
    const content = await readFilePromise("example.txt");
    console.log("File content:", content);
  } catch (err) {
    console.error("Error:", err);
  }
}

/**
 * Example 8: Promise Chaining
 * Chain multiple asynchronous operations
 */
function promiseChaining() {
  readFilePromise("file1.txt")
    .then((data1) => {
      console.log("File 1 read");
      return readFilePromise("file2.txt");
    })
    .then((data2) => {
      console.log("File 2 read");
      return readFilePromise("file3.txt");
    })
    .then((data3) => {
      console.log("File 3 read");
      console.log("All files processed!");
    })
    .catch((err) => {
      console.error("Error:", err);
    });
}

/**
 * Example 9: Promise.all() - Parallel Execution
 * Run multiple promises concurrently, wait for all to complete
 */
async function promiseAll() {
  try {
    const results = await Promise.all([
      readFilePromise("file1.txt"),
      readFilePromise("file2.txt"),
      readFilePromise("file3.txt"),
    ]);

    console.log("All files read in parallel!");
    console.log("Results:", results);
  } catch (err) {
    console.error("One or more operations failed:", err);
  }
}

/**
 * Example 10: Promise.race() - First to Finish
 * Get the first promise that resolves or rejects
 */
async function promiseRace() {
  const tasks = [
    new Promise((resolve) =>
      setTimeout(() => resolve("Task 1"), 1000),
    ),
    new Promise((resolve) =>
      setTimeout(() => resolve("Task 2"), 500),
    ),
    new Promise((resolve) =>
      setTimeout(() => resolve("Task 3"), 1500),
    ),
  ];

  const winner = await Promise.race(tasks);
  console.log("First to finish:", winner);
}

/**
 * Example 11: Promise.allSettled() - Wait for All
 * Wait for all promises to settle (fulfilled or rejected)
 */
async function promiseAllSettled() {
  const promises = [
    readFilePromise("exists.txt"),
    readFilePromise("non-existent.txt"),
    readFilePromise("also-exists.txt"),
  ];

  const results = await Promise.allSettled(promises);

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      console.log(`Promise ${index}: Success - ${result.value.slice(0, 20)}...`);
    } else {
      console.log(`Promise ${index}: Failed - ${result.reason.message}`);
    }
  });
}

/**
 * Example 12: Promise.any() - First Success
 * Get first fulfilled promise, ignore rejections until all fail
 */
async function promiseAny() {
  const promises = [
    Promise.reject(new Error("Failed 1")),
    Promise.reject(new Error("Failed 2")),
    Promise.resolve("Success!"),
    Promise.reject(new Error("Failed 3")),
  ];

  try {
    const result = await Promise.any(promises);
    console.log("First successful:", result);
  } catch (err: any) {
    console.error("All promises rejected:", err.message);
  }
}

// ============================================================================
// TOPIC 3: ASYNC/AWAIT
// ============================================================================

/**
 * Example 13: Basic Async/Await
 * Makes asynchronous code look and behave like synchronous code
 */
async function basicAsyncAwait() {
  console.log("Start");

  // Wait for promise to resolve
  const result = await new Promise<string>((resolve) => {
    setTimeout(() => resolve("Completed!"), 1000);
  });

  console.log("Result:", result);
  console.log("End");
}

/**
 * Example 14: Sequential Async Operations
 * Execute async operations one after another
 */
async function sequentialOperations() {
  console.log("Reading files sequentially...");

  const file1 = await readFilePromise("file1.txt");
  console.log("File 1 read");

  const file2 = await readFilePromise("file2.txt");
  console.log("File 2 read");

  const file3 = await readFilePromise("file3.txt");
  console.log("File 3 read");

  console.log("All done!");
}

/**
 * Example 15: Parallel Async Operations
 * Execute operations concurrently using Promise.all with async/await
 */
async function parallelOperations() {
  console.log("Reading files in parallel...");

  const [file1, file2, file3] = await Promise.all([
    readFilePromise("file1.txt"),
    readFilePromise("file2.txt"),
    readFilePromise("file3.txt"),
  ]);

  console.log("All files read concurrently!");
}

/**
 * Example 16: Error Handling with Try/Catch
 * Clean error handling with async/await
 */
async function errorHandlingTryCatch() {
  try {
    const data = await readFilePromise("non-existent.txt");
    console.log("Data:", data);
  } catch (err) {
    console.error("Caught error:", err);
  }
}

/**
 * Example 17: Multiple Try/Catch Blocks
 * Handle different operations separately
 */
async function multipleTryCatch() {
  try {
    const file1 = await readFilePromise("file1.txt");
    console.log("File 1 read successfully");
  } catch (err) {
    console.error("Failed to read file 1:", err);
  }

  try {
    const file2 = await readFilePromise("file2.txt");
    console.log("File 2 read successfully");
  } catch (err) {
    console.error("Failed to read file 2:", err);
  }
}

/**
 * Example 18: Finally Block
 * Code that runs regardless of success or failure
 */
async function finallyBlock() {
  try {
    console.log("Starting operation...");
    await readFilePromise("example.txt");
    console.log("Operation completed!");
  } catch (err) {
    console.error("Operation failed:", err);
  } finally {
    console.log("Cleanup code runs here (always)");
  }
}

/**
 * Example 19: Async Function Return Value
 * Async functions always return a Promise
 */
async function asyncFunctionReturns() {
  return "This is wrapped in a Promise";
}

async function demoAsyncReturn() {
  const result = await asyncFunctionReturns();
  console.log(result); // "This is wrapped in a Promise"
}

/**
 * Example 20: Awaiting Non-Promise Values
 * await works with any value (already resolved Promise)
 */
async function awaitNonPromise() {
  const value = await "Not a promise";
  console.log(value); // "Not a promise"

  const number = await 42;
  console.log(number); // 42
}

// ============================================================================
// TOPIC 4: THE EVENT LOOP
// ============================================================================

/**
 * Example 21: Understanding the Event Loop
 * Node.js uses an event-driven, non-blocking I/O model
 */
function eventLoopDemo() {
  console.log("1. Script start");

  // Callback queue - executes after current operation completes
  fs.readFile("example.txt", () => {
    console.log("2. File read callback (I/O callback)");
  });

  // Microtask queue - executes after current operation, before I/O callbacks
  Promise.resolve().then(() => {
    console.log("3. Promise (microtask)");
  });

  // Timer - executes after minimum threshold
  setTimeout(() => {
    console.log("4. setTimeout (timer)");
  }, 0);

  console.log("5. Script end");
  // Execution order: 1 -> 5 -> 3 -> 4 -> 2 (approximate, depends on I/O timing)
}

/**
 * Example 22: Event Loop Phases
 * Demonstrates different queues and their priorities
 */
function eventLoopPhases() {
  console.log("=== Start ===");

  // Timers phase
  setTimeout(() => console.log("1. setTimeout"), 0);

  // I/O callbacks phase
  fs.readFile("example.txt", () => console.log("2. I/O callback"));

  // Check/SetImmediate phase
  setImmediate(() => console.log("3. setImmediate"));

  // Microtasks (higher priority)
  Promise.resolve().then(() => console.log("4. Promise.then"));

  // nextTick queue (highest priority, runs before microtasks)
  process.nextTick(() => console.log("5. nextTick"));

  console.log("=== End ===");
}

/**
 * Example 23: Blocking the Event Loop
 * Synchronous operations block the event loop
 */
function blockingEventLoop() {
  console.log("1. Start");

  // I/O callback (non-blocking)
  fs.readFile("example.txt", () => {
    console.log("2. I/O callback");
  });

  // This blocks the event loop for 2 seconds
  const start = Date.now();
  while (Date.now() - start < 2000) {
    // Busy wait - BLOCKS everything!
  }

  console.log("3. After blocking");
  // The I/O callback will be delayed by the blocking operation
}

// ============================================================================
// TOPIC 5: PROCESS.NEXTTICK()
// ============================================================================

/**
 * Example 24: Basic process.nextTick()
 * Executes callback after current operation completes, BEFORE event loop continues
 */
function basicNextTick() {
  console.log("1. Start");

  process.nextTick(() => {
    console.log("2. nextTick callback");
  });

  console.log("3. End");
  // Order: 1 -> 3 -> 2 (nextTick runs before I/O and timers)
}

/**
 * Example 25: nextTick vs setTimeout
 * nextTick has higher priority than timers
 */
function nextTickVsSetTimeout() {
  console.log("1. Start");

  setTimeout(() => {
    console.log("2. setTimeout");
  }, 0);

  process.nextTick(() => {
    console.log("3. nextTick");
  });

  console.log("4. End");
  // Order: 1 -> 4 -> 3 -> 2 (nextTick before setTimeout)
}

/**
 * Example 26: nextTick vs Promise
 * nextTick queue runs before microtask (Promise) queue
 */
function nextTickVsPromise() {
  Promise.resolve().then(() => console.log("1. Promise"));

  process.nextTick(() => console.log("2. nextTick"));

  console.log("3. Synchronous");
  // Order: 3 -> 2 -> 1 (nextTick before Promise)
}

/**
 * Example 27: Multiple nextTick Calls
 * All nextTick callbacks are processed before moving to next phase
 */
function multipleNextTick() {
  process.nextTick(() => {
    console.log("1. First nextTick");
    process.nextTick(() => {
      console.log("2. Nested nextTick");
    });
  });

  process.nextTick(() => {
    console.log("3. Second nextTick");
  });

  setTimeout(() => {
    console.log("4. setTimeout");
  }, 0);

  console.log("5. Sync code");
  // Order: 5 -> 1 -> 3 -> 2 -> 4
}

/**
 * Example 28: Use Case - Cleaning Up After Async Operation
 * Ensuring callback runs before event loop continues
 */
function apiWithCallback(callback: () => void) {
  // Do some setup
  console.log("Setting up API...");

  // Ensure callback runs after current function completes,
  // but before I/O callbacks
  process.nextTick(callback);
}

function demoNextTickUseCase() {
  apiWithCallback(() => {
    console.log("API callback");
  });

  console.log("After API call");
  // Order: "Setting up..." -> "After API call" -> "API callback"
}

/**
 * Example 29: nextTick Warning - Stack Overflow
 * Recursive nextTick can starve the event loop
 */
function starveEventLoop() {
  let count = 0;

  function recursive() {
    count++;
    if (count > 10000) {
      console.log("Stopped after", count, "iterations");
      return;
    }

    // This prevents the event loop from processing other tasks!
    process.nextTick(recursive);
  }

  recursive();
}

// ============================================================================
// TOPIC 6: SETIMMEDIATE()
// ============================================================================

/**
 * Example 30: Basic setImmediate()
 * Executes in the next iteration of the event loop (Check phase)
 */
function basicSetImmediate() {
  console.log("1. Start");

  setImmediate(() => {
    console.log("2. setImmediate callback");
  });

  console.log("3. End");
  // Order: 1 -> 3 -> 2
}

/**
 * Example 31: setImmediate vs setTimeout(..., 0)
 * Timing can vary depending on context
 */
function setImmediateVsTimeout() {
  setTimeout(() => console.log("1. setTimeout"), 0);
  setImmediate(() => console.log("2. setImmediate"));

  // In I/O callback: setImmediate runs first
  // In main module: order is non-deterministic (can vary)
}

/**
 * Example 32: setImmediate Inside I/O Callback
 * setImmediate is always first in I/O callbacks
 */
function setImmediateInIOCallback() {
  fs.readFile("example.txt", () => {
    setTimeout(() => console.log("1. setTimeout"), 0);
    setImmediate(() => console.log("2. setImmediate"));
    // Always: setImmediate before setTimeout in I/O callbacks
  });
}

/**
 * Example 33: Breaking Long-Running Tasks
 * Use setImmediate to break up CPU-intensive work
 */
let completedIterations = 0;

function processLargeArray() {
  const array = new Array(1000000).fill(0);
  let index = 0;

  function processChunk() {
    const startTime = Date.now();

    // Process for up to 5ms per iteration
    while (index < array.length && Date.now() - startTime < 5) {
      // Simulate processing
      array[index] = array[index] + 1;
      index++;
    }

    if (index < array.length) {
      // Continue in next event loop iteration
      setImmediate(processChunk);
    } else {
      console.log("Processing complete!");
    }
  }

  processChunk();
}

/**
 * Example 34: setImmediate for Recursive Function
 * Prevent stack overflow with zero-cost async branching
 */
function recursiveSetImmediate(depth: number = 0) {
  if (depth >= 10000) {
    console.log("Reached depth:", depth);
    return;
  }

  setImmediate(() => recursiveSetImmediate(depth + 1));
}

/**
 * Example 35: Execution Order Complete Demo
 */
function completeExecutionOrder() {
  console.log("=== START ===");

  // Synchronous
  console.log("1. Synchronous code");

  // nextTick queue (highest priority)
  process.nextTick(() => {
    console.log("2. nextTick");
  });

  // Microtask queue (second priority)
  Promise.resolve().then(() => {
    console.log("3. Promise");
  });

  // Timer phase (lowest in this example)
  setTimeout(() => {
    console.log("4. setTimeout");
  }, 0);

  // Check phase (runs after I/O callbacks)
  setImmediate(() => {
    console.log("5. setImmediate");
  });

  // I/O callback (runs after timers)
  fs.readFile("example.txt", () => {
    console.log("6. I/O callback");
  });

  console.log("=== END (synchronous) ===");
}

// ============================================================================
// EXPORT FUNCTIONS FOR TESTING
// ============================================================================

export {
  // Callbacks
  syncVsAsync,
  demoBasicCallback,
  demoErrorFirstCallback,
  callbackHell,
  avoidCallbackHell,
  // Promises
  createBasicPromise,
  demoBasicPromise,
  readFilePromise,
  demoConvertToPromise,
  promiseChaining,
  promiseAll,
  promiseRace,
  promiseAllSettled,
  promiseAny,
  // Async/Await
  basicAsyncAwait,
  sequentialOperations,
  parallelOperations,
  errorHandlingTryCatch,
  multipleTryCatch,
  finallyBlock,
  asyncFunctionReturns,
  demoAsyncReturn,
  awaitNonPromise,
  // Event Loop
  eventLoopDemo,
  eventLoopPhases,
  blockingEventLoop,
  // process.nextTick
  basicNextTick,
  nextTickVsSetTimeout,
  nextTickVsPromise,
  multipleNextTick,
  demoNextTickUseCase,
  starveEventLoop,
  // setImmediate
  basicSetImmediate,
  setImmediateVsTimeout,
  setImmediateInIOCallback,
  processLargeArray,
  recursiveSetImmediate,
  completeExecutionOrder,
};

// ============================================================================
// DEMO: RUN EXAMPLES
// ============================================================================

if (import.meta.url === `file://${process.argv[1]}`) {
  // Uncomment the example you want to run:

  // Callbacks
  // syncVsAsync();
  // demoBasicCallback();
  // demoErrorFirstCallback();
  // callbackHell();
  // avoidCallbackHell();

  // Promises
  // demoBasicPromise();
  // demoConvertToPromise();
  // promiseChaining();
  // promiseAll();
  // promiseRace();
  // promiseAllSettled();
  // promiseAny();

  // Async/Await
  // basicAsyncAwait();
  // sequentialOperations();
  // parallelOperations();
  // errorHandlingTryCatch();
  // multipleTryCatch();
  // finallyBlock();
  // demoAsyncReturn();
  // awaitNonPromise();

  // Event Loop
  // eventLoopDemo();
  // eventLoopPhases();
  // blockingEventLoop();

  // process.nextTick
  // basicNextTick();
  // nextTickVsSetTimeout();
  // nextTickVsPromise();
  // multipleNextTick();
  // demoNextTickUseCase();
  // starveEventLoop();

  // setImmediate
  // basicSetImmediate();
  // setImmediateVsTimeout();
  // setImmediateInIOCallback();
  // processLargeArray();
  // recursiveSetImmediate();
  // completeExecutionOrder();

  console.log("Uncomment an example function to run it!");
}
