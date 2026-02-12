/**
 * File Manipulation Examples in Node.js
 * Based on Node.js documentation:
 * - Working with file descriptors
 * - Reading files
 * - Writing files
 * - File stats
 * - Working with directories
 * - Working with file paths
 */

import * as fs from "node:fs";
import * as fsPromises from "node:fs/promises";
import * as path from "node:path";

// ============================================================================
// TOPIC 1: WORKING WITH FILE DESCRIPTORS
// ============================================================================

/**
 * Example 1: Opening a File and Getting File Descriptor
 * A file descriptor is a reference to an open file, returned as a number
 */
function openFileWithDescriptor() {
  // Open file for reading and writing
  fs.open(
    "example.txt",
    "r+",
    (err: NodeJS.ErrnoException | null, fd: number) => {
      if (err) {
        console.error("Error opening file:", err);
        return;
      }
      console.log("File descriptor:", fd);

      // Always close the file descriptor when done
      fs.close(fd, (err) => {
        if (err) console.error("Error closing file:", err);
      });
    },
  );
}

/**
 * Example 2: Opening File with Promise-based API
 * Using fs/promises for modern async/await syntax
 */
async function openFileWithPromises() {
  try {
    const fileHandle = await fsPromises.open("example.txt", "r");
    console.log("File handle:", fileHandle);

    // FileHandle has a file descriptor property
    console.log("File descriptor:", fileHandle.fd);

    // Always close when done
    await fileHandle.close();
  } catch (err) {
    console.error("Error:", err);
  }
}

/**
 * Example 3: Reading from File Descriptor
 * Read specific position in file using file descriptor
 */
function readFromDescriptor() {
  fs.open("example.txt", "r", (err, fd) => {
    if (err) {
      console.error("Error opening file:", err);
      return;
    }

    const buffer = Buffer.alloc(1024); // Allocate buffer

    fs.read(
      fd,
      buffer,
      0,
      buffer.length,
      0, // Position to start reading (0 = beginning)
      (err, bytesRead, buffer) => {
        if (err) {
          console.error("Error reading:", err);
          return;
        }

        console.log("Bytes read:", bytesRead);
        console.log("Content:", buffer.toString("utf8", 0, bytesRead));

        fs.close(fd, (err) => {
          if (err) console.error("Error closing:", err);
        });
      },
    );
  });
}

/**
 * Example 4: Writing to File Descriptor
 * Write to specific position in file
 */
function writeToDescriptor() {
  fs.open("example.txt", "w", (err, fd) => {
    if (err) {
      console.error("Error opening file:", err);
      return;
    }

    const content = "Hello from file descriptor!";

    fs.write(fd, content, (err, written, string) => {
      if (err) {
        console.error("Error writing:", err);
        return;
      }

      console.log("Bytes written:", written);

      fs.close(fd, (err) => {
        if (err) console.error("Error closing:", err);
      });
    });
  });
}

// ============================================================================
// TOPIC 2: READING FILES
// ============================================================================

/**
 * Example 5: Read File Synchronously
 * Blocks execution until file is read
 */
function readFileSynchronously() {
  try {
    const data = fs.readFileSync("example.txt", "utf8");
    console.log("File content:", data);
  } catch (err) {
    console.error("Error reading file:", err);
  }
}

/**
 * Example 6: Read File Asynchronously (Callback)
 * Non-blocking with callback
 */
function readFileAsynchronously() {
  fs.readFile("example.txt", "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file:", err);
      return;
    }
    console.log("File content:", data);
  });
}

/**
 * Example 7: Read File with Promises
 * Modern approach using async/await
 */
async function readFileWithPromises() {
  try {
    const data = await fsPromises.readFile("example.txt", "utf8");
    console.log("File content:", data);
  } catch (err) {
    console.error("Error reading file:", err);
  }
}

/**
 * Example 8: Read File as Buffer
 * Read binary data or get raw buffer
 */
async function readFileAsBuffer() {
  try {
    const buffer = await fsPromises.readFile("example.txt");
    console.log("Buffer:", buffer);
    console.log("As string:", buffer.toString("utf8"));
  } catch (err) {
    console.error("Error reading file:", err);
  }
}

/**
 * Example 9: Stream File Reading
 * For large files - read chunks instead of loading entire file
 */
function readFileWithStreams() {
  const readStream = fs.createReadStream("example.txt", {
    encoding: "utf8",
    highWaterMark: 64 * 1024, // 64KB chunks
  });

  let data = "";

  readStream.on("data", (chunk) => {
    console.log("Received chunk of size:", chunk.length);
    data += chunk;
  });

  readStream.on("end", () => {
    console.log("Finished reading. Total length:", data.length);
  });

  readStream.on("error", (err) => {
    console.error("Stream error:", err);
  });
}

// ============================================================================
// TOPIC 3: WRITING FILES
// ============================================================================

/**
 * Example 10: Write File Synchronously
 * Blocks until write completes
 */
function writeFileSynchronously() {
  const content = "Hello, World!\nThis is synchronous write.";

  try {
    fs.writeFileSync("output.txt", content, "utf8");
    console.log("File written successfully");
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

/**
 * Example 11: Write File Asynchronously
 * Non-blocking write with callback
 */
function writeFileAsynchronously() {
  const content = "Hello, World!\nThis is asynchronous write.";

  fs.writeFile("output.txt", content, "utf8", (err) => {
    if (err) {
      console.error("Error writing file:", err);
      return;
    }
    console.log("File written successfully");
  });
}

/**
 * Example 12: Write File with Promises
 * Modern async/await approach
 */
async function writeFileWithPromises() {
  const content = "Hello, World!\nThis uses promises.";

  try {
    await fsPromises.writeFile("output.txt", content, "utf8");
    console.log("File written successfully");
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

/**
 * Example 13: Append to File
 * Add content to end of existing file
 */
async function appendToFile() {
  const content = "\nThis line is appended.";

  try {
    await fsPromises.appendFile("output.txt", content, "utf8");
    console.log("Content appended successfully");
  } catch (err) {
    console.error("Error appending to file:", err);
  }
}

/**
 * Example 14: Write File with Stream
 * Stream content to file (memory efficient for large data)
 */
function writeFileStream() {
  const writeStream = fs.createWriteStream("output.txt", {
    encoding: "utf8",
  });

  writeStream.write("First line\n");
  writeStream.write("Second line\n");
  writeStream.write("Third line\n");

  // Important: mark the end of stream
  writeStream.end();

  writeStream.on("finish", () => {
    console.log("Write stream completed");
  });

  writeStream.on("error", (err) => {
    console.error("Stream error:", err);
  });
}

/**
 * Example 15: Pipe Streams
 * Efficiently copy from read stream to write stream
 */
function pipeStreams() {
  const readStream = fs.createReadStream("source.txt");
  const writeStream = fs.createWriteStream("destination.txt");

  // Pipe automatically manages flow control
  readStream.pipe(writeStream);

  writeStream.on("finish", () => {
    console.log("File copied successfully");
  });

  writeStream.on("error", (err) => {
    console.error("Write error:", err);
  });
}

// ============================================================================
// TOPIC 4: FILE STATS
// ============================================================================

/**
 * Example 16: Get File Statistics
 * Get information about file: size, creation time, permissions, etc.
 */
function getFileStats() {
  fs.stat("example.txt", (err, stats) => {
    if (err) {
      console.error("Error getting stats:", err);
      return;
    }

    console.log("File stats:", stats);
    console.log("Is file:", stats.isFile());
    console.log("Is directory:", stats.isDirectory());
    console.log("Size:", stats.size, "bytes");
    console.log("Created:", stats.birthtime);
    console.log("Modified:", stats.mtime);
    console.log("Accessed:", stats.atime);
    console.log("Mode (permissions):", stats.mode.toString(8));
  });
}

/**
 * Example 17: Check if Path Exists and its Type
 * Determine if file exists and what type it is
 */
async function checkPathType() {
  try {
    const stats = await fsPromises.stat("example.txt");

    if (stats.isFile()) {
      console.log("It's a file");
    } else if (stats.isDirectory()) {
      console.log("It's a directory");
    } else if (stats.isSymbolicLink()) {
      console.log("It's a symbolic link");
    }
  } catch (err: any) {
    if (err.code === "ENOENT") {
      console.log("Path does not exist");
    } else {
      console.error("Error:", err);
    }
  }
}

/**
 * Example 18: Watch for File Changes
 * Monitor file or directory for changes
 */
function watchFile() {
  const watcher = fs.watch("example.txt", (eventType, filename) => {
    console.log(`Event: ${eventType}`);
    console.log(`File: ${filename}`);
  });

  // Stop watching after 10 seconds
  setTimeout(() => {
    watcher.close();
    console.log("Stopped watching");
  }, 10000);
}

// ============================================================================
// TOPIC 5: WORKING WITH DIRECTORIES
// ============================================================================

/**
 * Example 19: Create Directory
 * Create a new directory
 */
async function createDirectory() {
  try {
    await fsPromises.mkdir("new-directory");
    console.log("Directory created");
  } catch (err: any) {
    if (err.code === "EEXIST") {
      console.log("Directory already exists");
    } else {
      console.error("Error creating directory:", err);
    }
  }
}

/**
 * Example 20: Create Nested Directories
 * Create directory with recursive option
 */
async function createNestedDirectories() {
  try {
    await fsPromises.mkdir("parent/child/grandchild", { recursive: true });
    console.log("Nested directories created");
  } catch (err) {
    console.error("Error:", err);
  }
}

/**
 * Example 21: Read Directory Contents
 * Get list of files and subdirectories
 */
async function readDirectory() {
  try {
    const files = await fsPromises.readdir(".");
    console.log("Directory contents:", files);

    // With file types
    const filesWithTypes = await fsPromises.readdir(".", {
      withFileTypes: true,
    });

    for (const file of filesWithTypes) {
      const type = file.isDirectory()
        ? "DIR"
        : file.isFile()
          ? "FILE"
          : "OTHER";
      console.log(`${file.name}: ${type}`);
    }
  } catch (err) {
    console.error("Error reading directory:", err);
  }
}

/**
 * Example 22: Delete Directory
 * Remove empty directory
 */
async function deleteDirectory() {
  try {
    await fsPromises.rmdir("empty-directory");
    console.log("Directory removed");
  } catch (err: any) {
    if (err.code === "ENOTEMPTY") {
      console.log("Directory is not empty");
    } else {
      console.error("Error:", err);
    }
  }
}

/**
 * Example 23: Delete Directory Recursively
 * Remove directory and all its contents
 */
async function deleteDirectoryRecursive() {
  try {
    await fsPromises.rm("directory-to-delete", {
      recursive: true,
      force: true,
    });
    console.log("Directory removed recursively");
  } catch (err) {
    console.error("Error:", err);
  }
}

// ============================================================================
// TOPIC 6: WORKING WITH FILE PATHS
// ============================================================================

/**
 * Example 24: Join Path Segments
 * Create path from segments
 */
function joinPaths() {
  const fullPath = path.join("folder", "subfolder", "file.txt");
  console.log("Joined path:", fullPath);
  // Output depends on OS: folder/subfolder/file.txt (Unix) or folder\subfolder\file.txt (Windows)
}

/**
 * Example 25: Resolve Absolute Path
 * Get absolute path from relative path
 */
function resolvePath() {
  const absolute = path.resolve("folder", "file.txt");
  console.log("Absolute path:", absolute);
}

/**
 * Example 26: Get Path Components
 * Extract directory name, basename, extension
 */
function parsePath() {
  const filePath = "/path/to/project/file.txt";

  console.log("Directory:", path.dirname(filePath)); // /path/to/project
  console.log("Basename:", path.basename(filePath)); // file.txt
  console.log("Extension:", path.extname(filePath)); // .txt
  console.log(
    "Name without ext:",
    path.basename(filePath, path.extname(filePath)),
  ); // file
}

/**
 * Example 27: Normalize Path
 * Clean up path with . and .. segments
 */
function normalizePaths() {
  console.log(path.normalize("/path/to/./../file.txt")); // /path/file.txt
  console.log(path.normalize("folder/subfolder/../file")); // folder/file
}

// ============================================================================
// TOPIC 7: FILE OPERATIONS (DELETE, RENAME, COPY)
// ============================================================================

/**
 * Example 28: Delete File
 * Remove a file
 */
async function deleteFile() {
  try {
    await fsPromises.unlink("file-to-delete.txt");
    console.log("File deleted");
  } catch (err: any) {
    if (err.code === "ENOENT") {
      console.log("File does not exist");
    } else {
      console.error("Error deleting file:", err);
    }
  }
}

/**
 * Example 29: Rename/Move File
 * Rename or move file to new location
 */
async function renameFile() {
  try {
    await fsPromises.rename("old-name.txt", "new-name.txt");
    console.log("File renamed/moved successfully");
  } catch (err) {
    console.error("Error renaming:", err);
  }
}

/**
 * Example 30: Copy File
 * Copy file to new location
 */
async function copyFile() {
  try {
    await fsPromises.copyFile("source.txt", "destination.txt");
    console.log("File copied successfully");
  } catch (err) {
    console.error("Error copying:", err);
  }
}

/**
 * Example 31: Copy File with Constants
 * Control behavior when destination exists
 */
async function copyFileWithOptions() {
  try {
    // Fail if destination exists
    await fsPromises.copyFile(
      "source.txt",
      "dest.txt",
      fs.constants.COPYFILE_EXCL,
    );

    // Or overwrite (default behavior)
    // await fsPromises.copyFile('source.txt', 'dest.txt', fs.constants.COPYFILE_EXCL);

    console.log("File copied");
  } catch (err: any) {
    if (err.code === "EEXIST") {
      console.log("Destination already exists");
    } else {
      console.error("Error:", err);
    }
  }
}

// ============================================================================
// EXPORT FUNCTIONS FOR TESTING
// ============================================================================

export {
  // Working with file descriptors
  openFileWithDescriptor,
  openFileWithPromises,
  readFromDescriptor,
  writeToDescriptor,
  // Reading files
  readFileSynchronously,
  readFileAsynchronously,
  readFileWithPromises,
  readFileAsBuffer,
  readFileWithStreams,
  // Writing files
  writeFileSynchronously,
  writeFileAsynchronously,
  writeFileWithPromises,
  appendToFile,
  writeFileStream,
  pipeStreams,
  // File stats
  getFileStats,
  checkPathType,
  watchFile,
  // Working with directories
  createDirectory,
  createNestedDirectories,
  readDirectory,
  deleteDirectory,
  deleteDirectoryRecursive,
  // Working with file paths
  joinPaths,
  resolvePath,
  parsePath,
  normalizePaths,
  // File operations
  deleteFile,
  renameFile,
  copyFile,
  copyFileWithOptions,
};

// ============================================================================
// DEMO: RUN EXAMPLES
// ============================================================================

if (import.meta.url === `file://${process.argv[1]}`) {
  // Uncomment the example you want to run:

  // Working with file descriptors
  // openFileWithDescriptor();
  // openFileWithPromises();
  // readFromDescriptor();
  // writeToDescriptor();

  // Reading files
  // readFileSynchronously();
  // readFileAsynchronously();
  // readFileWithPromises();
  // readFileAsBuffer();
  // readFileWithStreams();

  // Writing files
  // writeFileSynchronously();
  // writeFileAsynchronously();
  // writeFileWithPromises();
  // appendToFile();
  // writeFileStream();
  // pipeStreams();

  // File stats
  // getFileStats();
  // checkPathType();
  // watchFile();

  // Working with directories
  // createDirectory();
  // createNestedDirectories();
  // readDirectory();
  // deleteDirectory();
  // deleteDirectoryRecursive();

  // Working with file paths
  // joinPaths();
  // resolvePath();
  // parsePath();
  // normalizePaths();

  // File operations
  // deleteFile();
  // renameFile();
  // copyFile();
  // copyFileWithOptions();

  console.log("Uncomment an example function to run it!");
}
