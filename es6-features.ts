// ES6 (ECMAScript 2015) Features Examples in TypeScript

console.log("=== ES6 (ECMAScript 2015) Features Examples ===\n");

// Wrap everything in an IIFE to avoid global scope pollution
(function () {
  // 1. let and const
  console.log("1. let and const");
let letVariable = "can be reassigned";
const constVariable = "cannot be reassigned";
console.log(`let variable: ${letVariable}`);
console.log(`const variable: ${constVariable}`);
letVariable = "reassigned!";
console.log(`After reassignment: ${letVariable}`);
// constVariable = "error"; // Would throw error
console.log();

// 2. Block Scope
console.log("2. Block Scope");
{
  let blockScoped = "I'm block scoped";
  var functionScoped = "I'm function scoped";
  console.log(`Inside block: ${blockScoped}, ${functionScoped}`);
}
// console.log(blockScoped); // Error: blockScoped is not defined
console.log(`Outside block: ${functionScoped}\n`);

// 3. Arrow Functions
console.log("3. Arrow Functions");
const add = (a: number, b: number): number => a + b;
const square = (x: number) => x * x;
const greetEs6 = (name: string) => `Hello, ${name}!`;
console.log(`add(5, 3): ${add(5, 3)}`);
console.log(`square(4): ${square(4)}`);
console.log(greetEs6("World"));
console.log();

// 4. Arrow Functions and 'this'
console.log("4. Arrow Functions and 'this'");
interface PersonES6 {
  name: string;
  age: number;
  greet: () => string;
  growOld: () => void;
}
const personES6: PersonES6 = {
  name: "John",
  age: 30,
  greet() {
    return `Hello, I'm ${this.name}`;
  },
  growOld() {
    // Arrow function preserves 'this'
    setTimeout(() => {
      this.age++;
      console.log(`  ${this.name} is now ${this.age} years old`);
    }, 100);
  },
};
console.log(personES6.greet());
personES6.growOld();
console.log();

// 5. Default Parameters
console.log("5. Default Parameters");
function multiply(a: number, b: number = 1): number {
  return a * b;
}
console.log(`multiply(5, 2): ${multiply(5, 2)}`);
console.log(`multiply(5): ${multiply(5)}`);
console.log();

// 6. Rest Parameters
console.log("6. Rest Parameters");
function sumAllEs6(...numbers: number[]): number {
  return numbers.reduce((sum, num) => sum + num, 0);
}
console.log(`sumAllEs6(1, 2, 3, 4, 5): ${sumAllEs6(1, 2, 3, 4, 5)}`);
console.log(`sumAllEs6(10, 20): ${sumAllEs6(10, 20)}`);
console.log();

// 7. Spread Operator
console.log("7. Spread Operator");
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const combined = [...arr1, ...arr2];
console.log(`Combined arrays: [${combined}]`);

const obj1 = { a: 1, b: 2 };
const obj2 = { c: 3, d: 4 };
const merged = { ...obj1, ...obj2 };
console.log(`Merged objects:`, merged);
console.log();

// 8. Template Literals
console.log("8. Template Literals");
const nameEs6 = "Alice";
const ageEs6 = 25;
const templateMessage = `Hello, my name is ${nameEs6} and I'm ${ageEs6} years old.`;
console.log(templateMessage);
const multiline = `This is a
multiline string
using template literals.`;
console.log(multiline);
console.log();

// 9. Destructuring - Arrays
console.log("9. Array Destructuring");
const colors = ["Red", "Green", "Blue"];
const [first, second, third] = colors;
console.log(`First: ${first}, Second: ${second}, Third: ${third}`);

// Skipping elements
const numbers = [1, 2, 3, 4, 5];
const [firstNum, , thirdNum] = numbers;
console.log(`First: ${firstNum}, Third: ${thirdNum}`);

// Rest in destructuring
const [head, ...tail] = numbers;
console.log(`Head: ${head}, Tail: [${tail}]`);
console.log();

// 10. Destructuring - Objects
console.log("10. Object Destructuring");
interface User {
  name: string;
  age: number;
  city: string;
  country?: string;
}
const user: User = { name: "Bob", age: 30, city: "New York" };
const { name: userName, age: userAge } = user;
console.log(`Name: ${userName}, Age: ${userAge}`);

// Destructuring with default values
const { country = "USA" } = user;
console.log(`Country: ${country}`);
console.log();

// 11. Destructuring in Function Parameters
console.log("11. Destructuring in Function Parameters");
interface PersonInfo {
  firstName: string;
  lastName: string;
  age: number;
}
function greetPerson({ firstName, lastName, age }: PersonInfo): string {
  return `Hello, ${firstName} ${lastName}, you're ${age} years old.`;
}
console.log(greetPerson({ firstName: "Jane", lastName: "Doe", age: 28 }));
console.log();

// 12. Enhanced Object Literals
console.log("12. Enhanced Object Literals");
const propName = "dynamic";
const value = "value";
const enhancedObj = {
  // Shorthand for properties
  propName,
  value,

  // Computed property names
  [propName + "Key"]: "computed value",

  // Method shorthand
  greet() {
    return "Hello!";
  },
};
console.log(enhancedObj);
console.log(enhancedObj.greet());
console.log();

// 13. Classes
console.log("13. Classes");
class Animal {
  protected name: string;
  constructor(name: string) {
    this.name = name;
  }

  speak(): string {
    return `${this.name} makes a sound`;
  }
}

class Dog extends Animal {
  private breed: string;
  constructor(name: string, breed: string) {
    super(name);
    this.breed = breed;
  }

  speak(): string {
    return `${this.name} barks!`;
  }

  getInfo(): string {
    return `${this.name} is a ${this.breed}`;
  }
}

const dog = new Dog("Buddy", "Golden Retriever");
console.log(dog.speak());
console.log(dog.getInfo());
console.log();

// 14. Getters and Setters in Classes
console.log("14. Getters and Setters in Classes");
class Circle {
  private _radius: number;

  constructor(radius: number) {
    this._radius = radius;
  }

  get radius(): number {
    return this._radius;
  }

  set radius(value: number) {
    if (value >= 0) {
      this._radius = value;
    }
  }

  get area(): number {
    return Math.PI * this._radius * this._radius;
  }
}

const circle = new Circle(5);
console.log(`Radius: ${circle.radius}`);
console.log(`Area: ${circle.area.toFixed(2)}`);
circle.radius = 10;
console.log(`New radius: ${circle.radius}, New area: ${circle.area.toFixed(2)}`);
console.log();

// 15. Static Methods
console.log("15. Static Methods");
class MathOperations {
  static add(a: number, b: number): number {
    return a + b;
  }

  static multiply(a: number, b: number): number {
    return a * b;
  }
}
console.log(`MathOperations.add(5, 3): ${MathOperations.add(5, 3)}`);
console.log(`MathOperations.multiply(4, 7): ${MathOperations.multiply(4, 7)}`);
console.log();

// 16. Symbols
console.log("16. Symbols");
const sym1 = Symbol("description");
const sym2 = Symbol("description");
// @ts-ignore - Symbols are always unique
console.log(`sym1 === sym2: ${sym1 === sym2}`);

const ID = Symbol("id");
interface PersonWithSymbol {
  name: string;
  [ID]: number;
}
const personWithSymbol: PersonWithSymbol = {
  name: "Alice",
  [ID]: 12345,
};
console.log(`Name: ${personWithSymbol.name}`);
console.log(`ID: ${personWithSymbol[ID]}`);
console.log();

// 17. Iterators
console.log("17. Iterators");
class MyIterator {
  private data: number[];
  private index: number;

  constructor(data: number[]) {
    this.data = data;
    this.index = 0;
  }

  [Symbol.iterator](): Iterator<number> {
    return this;
  }

  next(): IteratorResult<number> {
    if (this.index < this.data.length) {
      return { value: this.data[this.index++], done: false };
    }
    return { value: undefined, done: true };
  }
}

const iterator = new MyIterator([1, 2, 3]);
console.log(iterator.next()); // { value: 1, done: false }
console.log(iterator.next()); // { value: 2, done: false }
console.log(iterator.next()); // { value: 3, done: false }
console.log(iterator.next()); // { value: undefined, done: true }
console.log();

// 18. Generators
console.log("18. Generators");
function* numberGenerator() {
  yield 1;
  yield 2;
  yield 3;
}

const gen = numberGenerator();
console.log(gen.next().value); // 1
console.log(gen.next().value); // 2
console.log(gen.next().value); // 3

// Infinite generator
function* infiniteSequence() {
  let i = 0;
  while (true) {
    yield i++;
  }
}

const infiniteGen = infiniteSequence();
console.log(`First 5 values from infinite generator:`);
for (let i = 0; i < 5; i++) {
  process.stdout.write(`${infiniteGen.next().value} `);
}
console.log("\n");

// 19. for...of Loop
console.log("19. for...of Loop");
const fruits = ["Apple", "Banana", "Orange"];
console.log("Iterating over array:");
for (const fruit of fruits) {
  console.log(`  ${fruit}`);
}

console.log("Iterating over string:");
for (const char of "Hello") {
  console.log(`  ${char}`);
}
console.log();

// 20. for...in Loop (object properties)
console.log("20. for...in Loop");
const obj = { a: 1, b: 2, c: 3 };
console.log("Iterating over object properties:");
for (const key in obj) {
  console.log(`  ${key}: ${obj[key as keyof typeof obj]}`);
}
console.log();

// 21. Map
console.log("21. Map");
const map = new Map();
map.set("name", "Alice");
map.set("age", 25);
map.set(123, "number key");
console.log("Map entries:");
for (const [key, value] of map) {
  console.log(`  ${key}: ${value}`);
}
console.log(`Get name: ${map.get("name")}`);
console.log(`Has age: ${map.has("age")}`);
console.log(`Map size: ${map.size}`);
console.log();

// 22. Set
console.log("22. Set");
const set = new Set([1, 2, 3, 3, 4, 4, 5]);
console.log(`Set (unique values): [${[...set]}]`);
set.add(6);
set.add(1); // Duplicate, won't be added
console.log(`After adding 6 and 1: [${[...set]}]`);
console.log(`Has 3: ${set.has(3)}`);
console.log(`Set size: ${set.size}`);
console.log();

// 23. WeakMap
console.log("23. WeakMap");
interface KeyObject {
  id: number;
}
const key1: KeyObject = { id: 1 };
const key2: KeyObject = { id: 2 };
const weakMap = new WeakMap();
weakMap.set(key1, "Value for key1");
weakMap.set(key2, "Value for key2");
console.log(`Get value for key1: ${weakMap.get(key1)}`);
console.log(`Has key1: ${weakMap.has(key1)}`);
console.log();

// 24. WeakSet
console.log("24. WeakSet");
const weakSet = new WeakSet();
const weakSetObj1 = { id: 1 };
const weakSetObj2 = { id: 2 };
weakSet.add(weakSetObj1);
weakSet.add(weakSetObj2);
console.log(`Has weakSetObj1: ${weakSet.has(weakSetObj1)}`);
console.log(`WeakSet size: not available for WeakSet`);
console.log();

// 25. Promises
console.log("25. Promises");
const promise = new Promise<string>((resolve, reject) => {
  setTimeout(() => {
    resolve("Promise resolved!");
  }, 200);
});

promise.then((message) => {
  console.log(`  ${message}`);
});
console.log();

// 26. Promise.then() and .catch()
console.log("26. Promise.then() and .catch()");
const promiseWithError = new Promise<string>((resolve, reject) => {
  const success = Math.random() > 0.5;
  setTimeout(() => {
    if (success) {
      resolve("Success!");
    } else {
      reject(new Error("Something went wrong"));
    }
  }, 100);
});

promiseWithError
  .then((message) => console.log(`  Resolved: ${message}`))
  .catch((error) => console.log(`  Rejected: ${error.message}`));
console.log();

// 27. Promise.all()
console.log("27. Promise.all()");
const promise1 = Promise.resolve(1);
const promise2 = Promise.resolve(2);
const promise3 = Promise.resolve(3);

Promise.all([promise1, promise2, promise3]).then((values) => {
  console.log(`  Promise.all results: [${values}]`);
});
console.log();

// 28. Promise.race()
console.log("28. Promise.race()");
const slowPromise = new Promise((resolve) => setTimeout(() => resolve("Slow"), 200));
const fastPromise = new Promise((resolve) => setTimeout(() => resolve("Fast"), 100));

Promise.race([slowPromise, fastPromise]).then((value) => {
  console.log(`  Promise.race winner: ${value}`);
});
console.log();

// 29. Promise.resolve() and Promise.reject()
console.log("29. Promise.resolve() and Promise.reject()");
Promise.resolve("Immediate value").then((value) => {
  console.log(`  Resolved immediately: ${value}`);
});

Promise.reject(new Error("Immediate rejection")).catch((error) => {
  console.log(`  Rejected immediately: ${error.message}`);
});
console.log();

// 30. Fetch API (using Promises)
console.log("30. Fetch API (concept)");
console.log("  fetch('https://api.example.com/data')");
console.log("    .then(response => response.json())");
console.log("    .then(data => console.log(data))");
console.log("    .catch(error => console.error(error))");
console.log();

// 31. Modules (import/export)
console.log("31. Modules (import/export)");
console.log("  // export const myVar = 'value';");
console.log("  // export function myFunc() {}");
console.log("  // export default MyClass;");
console.log("  // import { myVar, myFunc } from './module';");
console.log("  // import MyClass from './module';");
console.log();

// 32. String.prototype.includes()
console.log("32. String.prototype.includes()");
const sentence = "The quick brown fox jumps over the lazy dog";
console.log(`Sentence: "${sentence}"`);
console.log(`Includes "fox": ${sentence.includes("fox")}`);
console.log(`Includes "cat": ${sentence.includes("cat")}`);
console.log();

// 33. String.prototype.startsWith()
console.log("33. String.prototype.startsWith()");
console.log(`Starts with "The": ${sentence.startsWith("The")}`);
console.log(`Starts with "quick": ${sentence.startsWith("quick")}`);
console.log();

// 34. String.prototype.endsWith()
console.log("34. String.prototype.endsWith()");
console.log(`Ends with "dog": ${sentence.endsWith("dog")}`);
console.log(`Ends with "fox": ${sentence.endsWith("fox")}`);
console.log();

// 35. String.prototype.repeat()
console.log("35. String.prototype.repeat()");
console.log(`"Ha".repeat(3): "${"Ha".repeat(3)}"`);
console.log(`"abc".repeat(2): "${"abc".repeat(2)}"`);
console.log();

// 36. String.prototype.padStart()
console.log("36. String.prototype.padStart()");
console.log(`"5".padStart(3, "0"): "${"5".padStart(3, "0")}"`);
console.log(`"123".padStart(5, "*"): "${"123".padStart(5, "*")}"`);
console.log();

// 37. String.prototype.padEnd()
console.log("37. String.prototype.padEnd()");
console.log(`"5".padEnd(3, "0"): "${"5".padEnd(3, "0")}"`);
console.log(`"123".padEnd(5, "*"): "${"123".padEnd(5, "*")}"`);
console.log();

// 38. Array.from()
console.log("38. Array.from()");
const arrayLike = { 0: "a", 1: "b", 2: "c", length: 3 };
const arrayFrom = Array.from(arrayLike);
console.log(`Array from array-like object: [${arrayFrom}]`);

const setForArray = new Set([1, 2, 3]);
const arrayFromSet = Array.from(setForArray);
console.log(`Array from Set: [${arrayFromSet}]`);
console.log();

// 39. Array.of()
console.log("39. Array.of()");
const arrayOf1 = Array.of(1);
const arrayOf3 = Array.of(1, 2, 3);
console.log(`Array.of(1): [${arrayOf1}]`);
console.log(`Array.of(1, 2, 3): [${arrayOf3}]`);
console.log(`new Array(3): [${new Array(3)}] (creates sparse array)`);
console.log();

// 40. Array.prototype.find()
console.log("40. Array.prototype.find()");
const numbersFind = [5, 12, 8, 130, 44];
const found = numbersFind.find((element) => element > 10);
console.log(`Numbers: [${numbersFind}]`);
console.log(`First element > 10: ${found}`);
console.log();

// 41. Array.prototype.findIndex()
console.log("41. Array.prototype.findIndex()");
const foundIndex = numbersFind.findIndex((element) => element > 10);
console.log(`Index of first element > 10: ${foundIndex}`);
console.log();

// 42. Array.prototype.fill()
console.log("42. Array.prototype.fill()");
const arrFill = [1, 2, 3, 4, 5];
console.log(`Original: [${arrFill}]`);
arrFill.fill(0);
console.log(`After fill(0): [${arrFill}]`);

arrFill.fill(1, 1, 3);
console.log(`After fill(1, 1, 3): [${arrFill}]`);
console.log();

// 43. Array.prototype.copyWithin()
console.log("43. Array.prototype.copyWithin()");
const arrCopy = [1, 2, 3, 4, 5];
console.log(`Original: [${arrCopy}]`);
arrCopy.copyWithin(0, 3);
console.log(`After copyWithin(0, 3): [${arrCopy}]`);
console.log();

// 44. Array.prototype.entries()
console.log("44. Array.prototype.entries()");
const arrEntries = ["a", "b", "c"];
console.log("Array entries:");
for (const [index, value] of arrEntries.entries()) {
  console.log(`  [${index}]: ${value}`);
}
console.log();

// 45. Array.prototype.keys()
console.log("45. Array.prototype.keys()");
console.log("Array keys:");
for (const key of arrEntries.keys()) {
  console.log(`  ${key}`);
}
console.log();

// 46. Array.prototype.values()
console.log("46. Array.prototype.values()");
console.log("Array values:");
for (const value of arrEntries.values()) {
  console.log(`  ${value}`);
}
console.log();

// 47. Number.isFinite()
console.log("47. Number.isFinite()");
console.log(`Number.isFinite(123): ${Number.isFinite(123)}`);
console.log(`Number.isFinite(Infinity): ${Number.isFinite(Infinity)}`);
console.log(`Number.isFinite("123"): ${Number.isFinite("123")}`); // false (different from global isFinite)
console.log();

// 48. Number.isNaN()
console.log("48. Number.isNaN()");
console.log(`Number.isNaN(NaN): ${Number.isNaN(NaN)}`);
console.log(`Number.isNaN("NaN"): ${Number.isNaN("NaN")}`); // false (different from global isNaN)
console.log(`Number.isNaN(123): ${Number.isNaN(123)}`);
console.log();

// 49. Number.isInteger()
console.log("49. Number.isInteger()");
console.log(`Number.isInteger(123): ${Number.isInteger(123)}`);
console.log(`Number.isInteger(123.45): ${Number.isInteger(123.45)}`);
console.log(`Number.isInteger("123"): ${Number.isInteger("123" as any)}`);
console.log();

// 50. Number.isSafeInteger()
console.log("50. Number.isSafeInteger()");
console.log(`Number.isSafeInteger(123): ${Number.isSafeInteger(123)}`);
console.log(`Number.isSafeInteger(Math.pow(2, 53)): ${Number.isSafeInteger(Math.pow(2, 53))}`);
console.log();

// 51. Number.EPSILON
console.log("51. Number.EPSILON");
console.log(`Number.EPSILON: ${Number.EPSILON}`);
console.log(`0.1 + 0.2 === 0.3: ${0.1 + 0.2 === 0.3}`);
console.log(`Math.abs((0.1 + 0.2) - 0.3) < Number.EPSILON: ${Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON}`);
console.log();

// 52. Number.MIN_SAFE_INTEGER and Number.MAX_SAFE_INTEGER
console.log("52. Number.MIN_SAFE_INTEGER and Number.MAX_SAFE_INTEGER");
console.log(`Number.MIN_SAFE_INTEGER: ${Number.MIN_SAFE_INTEGER}`);
console.log(`Number.MAX_SAFE_INTEGER: ${Number.MAX_SAFE_INTEGER}`);
console.log();

// 53. Math.trunc()
console.log("53. Math.trunc()");
console.log(`Math.trunc(4.9): ${Math.trunc(4.9)}`);
console.log(`Math.trunc(-4.9): ${Math.trunc(-4.9)}`);
console.log(`Math.trunc(0.123): ${Math.trunc(0.123)}`);
console.log();

// 54. Math.sign()
console.log("54. Math.sign()");
console.log(`Math.sign(5): ${Math.sign(5)}`);
console.log(`Math.sign(-5): ${Math.sign(-5)}`);
console.log(`Math.sign(0): ${Math.sign(0)}`);
console.log(`Math.sign(-0): ${Math.sign(-0)}`);
console.log();

// 55. Math.cbrt()
console.log("55. Math.cbrt()");
console.log(`Math.cbrt(27): ${Math.cbrt(27)}`);
console.log(`Math.cbrt(-8): ${Math.cbrt(-8)}`);
console.log();

// 56. Math.expm1() and Math.log1p()
console.log("56. Math.expm1() and Math.log1p()");
console.log(`Math.expm1(1): ${Math.expm1(1)}`); // e^1 - 1
console.log(`Math.log1p(Math.E - 1): ${Math.log1p(Math.E - 1)}`); // ln(1 + (e-1))
console.log();

// 57. Math.hypot()
console.log("57. Math.hypot()");
console.log(`Math.hypot(3, 4): ${Math.hypot(3, 4)}`); // sqrt(3^2 + 4^2)
console.log(`Math.hypot(3, 4, 5): ${Math.hypot(3, 4, 5)}`);
console.log();

// 58. Object.assign()
console.log("58. Object.assign()");
const target = { a: 1, b: 2 };
const source1 = { b: 3, c: 4 };
const source2 = { c: 5, d: 6 };
const assigned = Object.assign(target, source1, source2);
console.log(`Target:`, target);
console.log(`Assigned result:`, assigned);
console.log();

// 59. Object.setPrototypeOf()
console.log("59. Object.setPrototypeOf()");
interface ProtoObj {
  greeting: string;
}
const protoObj: ProtoObj = { greeting: "Hello" };
interface ObjWithProto {
  name: string;
  greeting?: string;
}
const objToSetProto: ObjWithProto = { name: "Alice" };
Object.setPrototypeOf(objToSetProto, protoObj);
console.log(`objToSetProto.greeting: ${objToSetProto.greeting}`);
console.log();

// 60. Function.prototype.toString() enhancement
console.log("60. Proxy (new in ES6)");
interface Target {
  message: string;
}
const targetObj: Target = {
  message: "Hello, World!",
};

const proxy = new Proxy(targetObj, {
  get(targetObj, prop: keyof Target) {
    if (prop in targetObj) {
      return targetObj[prop];
    }
    return `Property ${String(prop)} not found`;
  },
  set(targetObj, prop: keyof Target, value) {
    console.log(`Setting ${String(prop)} to ${value}`);
    targetObj[prop] = value;
    return true;
  },
});

console.log(`proxy.message: ${proxy.message}`);
proxy.message = "Hello, Proxy!";
console.log();

// Wait for async operations to complete
setTimeout(() => {
  console.log("=== End of ES6 Examples ===");
  console.log("})();"); // Close IIFE
}, 500);
})();
