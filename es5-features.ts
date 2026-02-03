// ES5 (ECMAScript 2009) Features Examples in TypeScript

console.log("=== ES5 (ECMAScript 2009) Features Examples ===\n");

// Wrap everything in an IIFE to avoid global scope pollution
(function () {
  // 1. Strict Mode
  console.log("1. Strict Mode");
// Note: Strict mode would be enabled with "use strict" at the beginning
// This file demonstrates ES5 features that work in both strict and non-strict mode
console.log("ES5 introduced 'use strict' for cleaner error handling\n");

// 2. Array.isArray()
console.log("2. Array.isArray()");
console.log(`Array.isArray([1, 2, 3]): ${Array.isArray([1, 2, 3])}`);
console.log(`Array.isArray("not an array"): ${Array.isArray("not an array")}`);
console.log(`Array.isArray(null): ${Array.isArray(null)}\n`);

// 3. Array.forEach()
console.log("3. Array.forEach()");
var fruits = ["Apple", "Banana", "Orange"];
console.log("Fruits:");
fruits.forEach(function (fruit, index) {
  console.log(`  ${index + 1}. ${fruit}`);
});
console.log();

// 4. Array.map()
console.log("4. Array.map()");
var numbers = [1, 2, 3, 4, 5];
var doubled = numbers.map(function (num) {
  return num * 2;
});
console.log(`Original: ${numbers.join(", ")}`);
console.log(`Doubled: ${doubled.join(", ")}\n`);

// 5. Array.filter()
console.log("5. Array.filter()");
var nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
var evenNumbers = nums.filter(function (num) {
  return num % 2 === 0;
});
console.log(`Original: ${nums.join(", ")}`);
console.log(`Even numbers: ${evenNumbers.join(", ")}\n`);

// 6. Array.reduce()
console.log("6. Array.reduce()");
var values = [1, 2, 3, 4, 5];
var sum = values.reduce(function (accumulator, currentValue) {
  return accumulator + currentValue;
}, 0);
console.log(`Values: ${values.join(", ")}`);
console.log(`Sum: ${sum}\n`);

// 7. Array.reduceRight()
console.log("7. Array.reduceRight()");
var nested = [
  [1, 2],
  [3, 4],
  [5, 6],
];
var flattened = nested.reduceRight(function (acc, curr) {
  return acc.concat(curr);
}, []);
console.log(`Nested: ${JSON.stringify(nested)}`);
console.log(`Flattened (right to left): ${flattened.join(", ")}\n`);

// 8. Array.every()
console.log("8. Array.every()");
var ages = [25, 30, 35, 40];
var allAdults = ages.every(function (age) {
  return age >= 18;
});
console.log(`Ages: ${ages.join(", ")}`);
console.log(`All adults (>= 18): ${allAdults}\n`);

// 9. Array.some()
console.log("9. Array.some()");
var scores = [65, 72, 85, 90, 58];
var hasPassingGrade = scores.some(function (score) {
  return score >= 70;
});
console.log(`Scores: ${scores.join(", ")}`);
console.log(`Has passing grade (>= 70): ${hasPassingGrade}\n`);

// 10. Array.indexOf()
console.log("10. Array.indexOf()");
var colors = ["Red", "Green", "Blue", "Green"];
console.log(`Colors: ${colors.join(", ")}`);
console.log(`indexOf("Green"): ${colors.indexOf("Green")}`);
console.log(`indexOf("Yellow"): ${colors.indexOf("Yellow")}\n`);

// 11. Array.lastIndexOf()
console.log("11. Array.lastIndexOf()");
console.log(`Colors: ${colors.join(", ")}`);
console.log(`lastIndexOf("Green"): ${colors.lastIndexOf("Green")}\n`);

// 12. JSON.parse()
console.log("12. JSON.parse()");
var jsonString = '{"name":"John","age":30,"city":"New York"}';
var objUser = JSON.parse(jsonString);
console.log(`JSON string: ${jsonString}`);
console.log(`Parsed object:`, objUser);
console.log(`Name: ${objUser.name}, Age: ${objUser.age}\n`);

// 13. JSON.stringify()
console.log("13. JSON.stringify()");
var personObj = {
  name: "Alice",
  age: 25,
  skills: ["JavaScript", "TypeScript"],
};
var jsonStringified = JSON.stringify(personObj);
console.log(`Object:`, personObj);
console.log(`JSON string: ${jsonStringified}\n`);

// 14. Date.now()
console.log("14. Date.now()");
var timestamp = Date.now();
console.log(`Current timestamp: ${timestamp}`);
console.log(`Current date: ${new Date(timestamp).toISOString()}\n`);

// 15. Date.toISOString()
console.log("15. Date.toISOString()");
var date = new Date();
console.log(`ISO string: ${date.toISOString()}\n`);

// 16. Date.toJSON()
console.log("16. Date.toJSON()");
var dateForJSON = new Date();
console.log(`Date to JSON: ${dateForJSON.toJSON()}\n`);

// 17. String.trim()
console.log("17. String.trim()");
var textWithSpaces = "   Hello World   ";
console.log(`Original: "${textWithSpaces}"`);
console.log(`Length before trim: ${textWithSpaces.length}`);
console.log(`After trim: "${textWithSpaces.trim()}"`);
console.log(`Length after trim: ${textWithSpaces.trim().length}\n`);

// 18. Function.bind()
console.log("18. Function.bind()");
interface PersonNew {
  name: string;
  age: number;
  greet(greeting: string, punctuation: string): string;
}
var personNew: PersonNew = {
  name: "John",
  age: 30,
  greet: function (greeting: string, punctuation: string) {
    return greeting + ", " + this.name + punctuation;
  },
};
var greetHello = personNew.greet.bind(personNew, "Hello");
console.log(greetHello("!"));
console.log();

// 19. Object.keys()
console.log("19. Object.keys()");
var user = { name: "Alice", age: 25, city: "London" };
var keys = Object.keys(user);
console.log(`Object:`, user);
console.log(`Keys: ${keys.join(", ")}\n`);

// 20. Object.values() (Note: Added in ES2017, but related to Object.keys)
console.log("20. Object.getOwnPropertyNames()");
var product = { id: 1, name: "Laptop", price: 999 };
var propertyNames = Object.getOwnPropertyNames(product);
console.log(`Object:`, product);
console.log(`Property names: ${propertyNames.join(", ")}\n`);

// 21. Object.getPrototypeOf()
console.log("21. Object.getPrototypeOf()");
var proto = { greeting: "Hello" };
var obj2 = Object.create(proto);
console.log(
  `Object.getPrototypeOf(obj2).greeting: ${Object.getPrototypeOf(obj2).greeting}\n`,
);

// 22. Object.create()
console.log("22. Object.create()");
var personProto = {
  name: "",
  greet: function () {
    return "Hello, I'm " + this.name;
  },
};
var personFromProto = Object.create(personProto);
personFromProto.name = "Bob";
console.log(personFromProto.greet());
console.log();

// 23. Object.defineProperty()
console.log("23. Object.defineProperty()");
var obj3: { _age?: number; age?: number } = {};
Object.defineProperty(obj3, "_age", {
  value: 30,
  writable: true,
  enumerable: false,
  configurable: true,
});
Object.defineProperty(obj3, "age", {
  get: function () {
    return this._age;
  },
  set: function (value) {
    if (value >= 0) {
      this._age = value;
    }
  },
  enumerable: true,
  configurable: true,
});
console.log(`Initial age: ${obj3.age}`);
obj3.age = 35;
console.log(`After setting to 35: ${obj3.age}`);
obj3.age = -5;
console.log(`After setting to -5: ${obj3.age} (negative rejected)\n`);

// 24. Object.defineProperties()
console.log("24. Object.defineProperties()");
var obj4: { firstName?: string; lastName?: string; fullName?: string } = {};
Object.defineProperties(obj4, {
  firstName: {
    value: "John",
    writable: true,
    enumerable: true,
  },
  lastName: {
    value: "Doe",
    writable: true,
    enumerable: true,
  },
  fullName: {
    get: function () {
      return this.firstName + " " + this.lastName;
    },
    enumerable: true,
  },
});
console.log(`Full name: ${obj4.fullName}\n`);

// 25. Object.getOwnPropertyDescriptor()
console.log("25. Object.getOwnPropertyDescriptor()");
var obj5 = { name: "Alice" };
var descriptor = Object.getOwnPropertyDescriptor(obj5, "name");
console.log(`Descriptor for 'name':`, descriptor);
console.log();

// 26. Object.getOwnPropertyDescriptors()
console.log("26. Object.getOwnPropertyDescriptors()");
var obj6 = { x: 1, y: 2 };
var descriptors = Object.getOwnPropertyDescriptors(obj6);
console.log(`Descriptors:`, descriptors);
console.log();

// 27. Object.seal()
console.log("27. Object.seal()");
var obj7 = { a: 1, b: 2 };
Object.seal(obj7);
obj7.a = 10; // Allowed
// obj7.c = 3; // Would throw error in strict mode
console.log(`After sealing and modifying:`, obj7);
console.log(`Is sealed: ${Object.isSealed(obj7)}\n`);

// 28. Object.freeze()
console.log("28. Object.freeze()");
var obj8 = { x: 1, y: 2 };
Object.freeze(obj8);
// obj8.x = 10; // Would fail silently in non-strict mode
console.log(`After freezing:`, obj8);
console.log(`Is frozen: ${Object.isFrozen(obj8)}\n`);

// 29. Object.preventExtensions()
console.log("29. Object.preventExtensions()");
var obj9 = { a: 1 };
Object.preventExtensions(obj9);
// obj9.b = 2; // Would fail in strict mode
console.log(`Is extensible: ${Object.isExtensible(obj9)}\n`);

// 30. Object.isSealed(), Object.isFrozen(), Object.isExtensible()
console.log("30. Object state checking methods");
var testObj = { prop: "value" };
console.log(`Initial state:`);
console.log(`  Is extensible: ${Object.isExtensible(testObj)}`);
console.log(`  Is sealed: ${Object.isSealed(testObj)}`);
console.log(`  Is frozen: ${Object.isFrozen(testObj)}`);
Object.preventExtensions(testObj);
console.log(`After preventExtensions:`);
console.log(`  Is extensible: ${Object.isExtensible(testObj)}\n`);

// 31. String.prototype.charAt()
console.log("31. String.charAt()");
var str = "Hello";
console.log(`String: "${str}"`);
console.log(`charAt(0): "${str.charAt(0)}"`);
console.log(`charAt(4): "${str.charAt(4)}"\n`);

// 32. String.prototype.charCodeAt()
console.log("32. String.charCodeAt()");
console.log(`charCodeAt(0): ${str.charCodeAt(0)}\n`);

// 33. String.prototype.concat()
console.log("33. String.concat()");
var str1 = "Hello";
var str2 = " World";
console.log(`concat(): "${str1.concat(str2)}"\n`);

// 34. String.prototype.indexOf()
console.log("34. String.indexOf()");
var sentence = "Hello World, Hello Universe";
console.log(`Sentence: "${sentence}"`);
console.log(`indexOf("Hello"): ${sentence.indexOf("Hello")}`);
console.log(`indexOf("Hello", 5): ${sentence.indexOf("Hello", 5)}\n`);

// 35. String.prototype.lastIndexOf()
console.log("35. String.lastIndexOf()");
console.log(`lastIndexOf("Hello"): ${sentence.lastIndexOf("Hello")}\n`);

// 36. String.prototype.localeCompare()
console.log("36. String.localeCompare()");
console.log(`"a".localeCompare("b"): ${"a".localeCompare("b")}`);
console.log(`"b".localeCompare("a"): ${"b".localeCompare("a")}`);
console.log(`"a".localeCompare("a"): ${"a".localeCompare("a")}\n`);

// 37. String.prototype.match()
console.log("37. String.match()");
var text2 = "The rain in Spain falls mainly in the plain";
var pattern = /ain/g;
var matches = text2.match(pattern);
console.log(`Text: "${text2}"`);
console.log(`Matches for /ain/g: ${matches}\n`);

// 38. String.prototype.replace()
console.log("38. String.replace()");
var text3 = "Hello World, World is big";
var replaced = text3.replace(/World/g, "Universe");
console.log(`Original: "${text3}"`);
console.log(`Replaced: "${replaced}"\n`);

// 39. String.prototype.search()
console.log("39. String.search()");
var text4 = "Hello World";
var position = text4.search(/World/);
console.log(`Text: "${text4}"`);
console.log(`Position of "World": ${position}\n`);

// 40. String.prototype.slice()
console.log("40. String.slice()");
var text5 = "Hello World";
console.log(`Text: "${text5}"`);
console.log(`slice(0, 5): "${text5.slice(0, 5)}"`);
console.log(`slice(-6): "${text5.slice(-6)}"\n`);

// 41. String.prototype.split()
console.log("41. String.split()");
var csv = "apple,banana,orange";
var fruits2 = csv.split(",");
console.log(`CSV: "${csv}"`);
console.log(`Split: ${fruits2.join(" | ")}\n`);

// 42. String.prototype.substring()
console.log("42. String.substring()");
var text6 = "Hello World";
console.log(`Text: "${text6}"`);
console.log(`substring(0, 5): "${text6.substring(0, 5)}"`);
console.log(`substring(6): "${text6.substring(6)}"\n`);

// 43. String.prototype.toLowerCase()
console.log("43. String.toLowerCase()");
var text7 = "HELLO WORLD";
console.log(`toLowerCase(): "${text7.toLowerCase()}"\n`);

// 44. String.prototype.toUpperCase()
console.log("44. String.toUpperCase()");
var text8 = "hello world";
console.log(`toUpperCase(): "${text8.toUpperCase()}"\n`);

// 45. String.prototype.trim()
console.log("45. String.trim()");
var text9 = "   Hello World   ";
console.log(`Original: "${text9}"`);
console.log(`trim(): "${text9.trim()}"\n`);

// 46. Array methods - concat()
console.log("46. Array.concat()");
var arr1 = [1, 2];
var arr2 = [3, 4];
var combined = arr1.concat(arr2);
console.log(`arr1: [${arr1}]`);
console.log(`arr2: [${arr2}]`);
console.log(`concat(): [${combined}]\n`);

// 47. Array methods - join()
console.log("47. Array.join()");
var words = ["Hello", "World", "TypeScript"];
console.log(`Array: [${words}]`);
console.log(`join(" "): "${words.join(" ")}"`);
console.log(`join("-"): "${words.join("-")}"\n`);

// 48. Array methods - slice()
console.log("48. Array.slice()");
var nums2 = [1, 2, 3, 4, 5];
console.log(`Array: [${nums2}]`);
console.log(`slice(1, 3): [${nums2.slice(1, 3)}]`);
console.log(`slice(2): [${nums2.slice(2)}]\n`);

// 49. Array methods - splice()
console.log("49. Array.splice()");
var nums3 = [1, 2, 3, 4, 5];
console.log(`Original: [${nums3}]`);
var removed = nums3.splice(2, 2, 10, 20);
console.log(`After splice(2, 2, 10, 20): [${nums3}]`);
console.log(`Removed elements: [${removed}]\n`);

// 50. Array methods - sort()
console.log("50. Array.sort()");
var unsorted = [3, 1, 4, 1, 5, 9, 2, 6];
console.log(`Unsorted: [${unsorted}]`);
unsorted.sort(function (a, b) {
  return a - b;
});
console.log(`Sorted (ascending): [${unsorted}]\n`);

// 51. Array methods - reverse()
console.log("51. Array.reverse()");
var nums4 = [1, 2, 3, 4, 5];
console.log(`Original: [${nums4}]`);
nums4.reverse();
console.log(`Reversed: [${nums4}]\n`);

// 52. Getter and Setter syntax
console.log("52. Getter and Setter");
var userObj: {
  _name: string;
  name: string;
  age: number;
} = {
  _name: "",
  get name(): string {
    return this._name;
  },
  set name(value: string) {
    this._name = value.toUpperCase();
  },
  age: 25,
};
userObj.name = "john";
console.log(`Set name to "john", got: "${userObj.name}"\n`);

// 53. Trailing commas in object literals and arrays
console.log("53. Trailing commas");
var objWithComma = { a: 1, b: 2, c: 3 };
var arrWithComma = [1, 2, 3];
console.log(`Object with trailing comma:`, objWithComma);
console.log(`Array with trailing comma: [${arrWithComma}]\n`);

// 54. Reserved words as property names
console.log("54. Reserved words as property names");
var objWithReserved = {
  for: "reserved",
  function: "also reserved",
  return: "and this too",
};
console.log(`Object with reserved words:`, objWithReserved);
console.log();

// 55. Multiline strings (using backslash - ES5 way)
console.log("55. Multiline strings (ES5 way)");
var multiLine =
  "This is a long string that \
spans multiple lines using \
backslash continuation";
console.log(`${multiLine}\n`);

// 56. Console methods
console.log("56. Console methods");
console.log("console.log() - General logging");
console.info("console.info() - Informational message");
console.warn("console.warn() - Warning message");
console.error("console.error() - Error message");
console.log();

// 57. setTimeout and setInterval
console.log("57. setTimeout example");
setTimeout(function () {
  console.log("  This message appears after 100ms");
}, 100);
console.log("  setTimeout scheduled\n");

console.log("58. setInterval example (clears after 300ms)");
var intervalId = setInterval(function () {
  console.log("  Interval tick");
}, 100);
setTimeout(function () {
  clearInterval(intervalId);
  console.log("  Interval cleared\n");
}, 310);

// 59. Encoded/Decoded URI methods
console.log("59. URI encoding/decoding");
var url = "https://example.com/search?q=hello world";
var encoded = encodeURIComponent(url);
var decoded = decodeURIComponent(encoded);
console.log(`Original: ${url}`);
console.log(`Encoded: ${encoded}`);
console.log(`Decoded: ${decoded}\n`);

// 60. isFinite() and isNaN()
console.log("60. isFinite() and isNaN()");
console.log(`isFinite(123): ${isFinite(123)}`);
console.log(`isFinite(Infinity): ${isFinite(Infinity)}`);
console.log(`isNaN(NaN): ${isNaN(NaN)}`);
console.log(`isNaN(123): ${isNaN(123)}\n`);

console.log("=== End of ES5 Examples ===");
})();
