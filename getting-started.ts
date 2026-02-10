// variables, functions, async/await
const add = (a: number, b: number) => a + b;

async function main() {
  await Promise.resolve();
  console.log(add(2, 3));
}

main();

// fs module
const fs = require("fs");

const content = fs.readFileSync("./file.txt", "utf8");
console.log(content);

// Browser ❌ cannot do this
// Node.js ✅ can

// Node.js runs JavaScript using Google’s V8 engine.
console.log(process.versions.v8);

// ES modules, destructuring, arrow functions
const user = { name: "Nhat", role: "dev" };
const { name } = user;

const greet = (name: string) => `Hello ${name}`;
console.log(greet(name));

// async/await
async function fetchData() {
  const response = await fetch("https://jsonplaceholder.typicode.com/todos/1");
  const data = await response.json();

  debugger; // execution pauses here
  console.log(data);
}

console.log("Fetching data...");
fetchData();

const ws = new WebSocket("wss://echo.websocket.events");

ws.CONNECTING; // 0
ws.onopen = () => console.log("WebSocket connection opened");
ws.onmessage = (event) => console.log("Received:", event.data);
ws.onerror = (error) => console.error("WebSocket error:", error);
ws.onclose = () => console.log("WebSocket connection closed");

// ws.send("Hello WebSocket");

if (process.env.NODE_ENV === "production") {
  console.log("Production mode");
} else {
  console.log("Development mode");
}

// Old (callback)
fs.readFile("file.txt", (err: Error, data: Buffer) => {
  if (err) throw err;
  console.log(data.toString());
});

// New (promise-based)
const fsSync = require("fs/promises");

async function readFileAsync() {
  try {
    const data = await fsSync.readFile("file.txt", "utf8");
    console.log(data);
  } catch (err) {
    console.error(err);
  }
}

readFileAsync();
