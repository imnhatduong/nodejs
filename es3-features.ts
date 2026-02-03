// ES3 Features Examples in TypeScript

console.log("=== ES3 Features Examples ===\n");

// Wrap everything in an IIFE to avoid global scope pollution
(function () {
  // 1. Variable Declarations (var - ES3)
  console.log("1. Variable Declarations (var)");
  var userName = "John";
  var age = 30;
  var isActive = true;
  console.log(`Name: ${userName}, Age: ${age}, Active: ${isActive}\n`);

// 2. Function Declarations
console.log("2. Function Declarations");
function greet(name: string): string {
  return "Hello, " + name;
}
console.log(greet("World"));
console.log();

// 3. Function Expressions
console.log("3. Function Expressions");
var add = function (a: number, b: number): number {
  return a + b;
};
console.log(`5 + 3 = ${add(5, 3)}\n`);

// 4. Primitive Types
console.log("4. Primitive Types");
var str = "String";
var num = 42;
var bool = true;
var empty = null;
var notDefined = undefined;
console.log(`String: ${str}, Number: ${num}, Boolean: ${bool}`);
console.log(`Null: ${empty}, Undefined: ${notDefined}\n`);

// 5. Objects
console.log("5. Objects");
interface PersonInfo {
  firstName: string;
  lastName: string;
  age: number;
  fullName(): string;
}
var person: PersonInfo = {
  firstName: "John",
  lastName: "Doe",
  age: 30,
  fullName: function (this: PersonInfo) {
    return this.firstName + " " + this.lastName;
  },
};
console.log(`Person: ${person.fullName()}`);
console.log(`Age: ${person.age}\n`);

// 6. Arrays
console.log("6. Arrays");
var fruits = ["Apple", "Banana", "Orange"];
console.log(`Fruits: ${fruits.join(", ")}`);
console.log(`First fruit: ${fruits[0]}`);
console.log(`Array length: ${fruits.length}\n`);

// 7. Array Methods
console.log("7. Array Methods");
var numbers = [1, 2, 3, 4, 5];
console.log(`Original: ${numbers.join(", ")}`);
console.log(`Push 6: ${numbers.push(6)}, Result: ${numbers.join(", ")}`);
numbers.pop();
console.log(`After pop: ${numbers.join(", ")}`);
console.log(`Join with "-": ${numbers.join("-")}\n`);

// 8. String Operations
console.log("8. String Operations");
var text = "Hello World";
console.log(`Original: "${text}"`);
console.log(`toUpperCase: "${text.toUpperCase()}"`);
console.log(`toLowerCase: "${text.toLowerCase()}"`);
console.log(`Substring: "${text.substring(0, 5)}"`);
console.log(`indexOf "World": ${text.indexOf("World")}\n`);

// 9. Conditional Statements
console.log("9. Conditional Statements");
var score = 85;
if (score >= 90) {
  console.log("Grade: A");
} else if (score >= 80) {
  console.log("Grade: B");
} else if (score >= 70) {
  console.log("Grade: C");
} else {
  console.log("Grade: F");
}
console.log();

// 10. Switch Statement
console.log("10. Switch Statement");
var day = "Monday";
switch (day) {
  case "Monday":
    console.log("Start of the work week");
    break;
  case "Friday":
    console.log("End of the work week");
    break;
  default:
    console.log("Midweek day");
}
console.log();

// 11. For Loops
console.log("11. For Loops");
console.log("For loop:");
for (var i = 0; i < 5; i++) {
  console.log(`  Count: ${i}`);
}
console.log();

// 12. While Loops
console.log("12. While Loops");
var count = 0;
console.log("While loop:");
while (count < 3) {
  console.log(`  Count: ${count}`);
  count++;
}
console.log();

// 13. Do-While Loop
console.log("13. Do-While Loop");
var x = 0;
console.log("Do-while loop:");
do {
  console.log(`  x: ${x}`);
  x++;
} while (x < 3);
console.log();

// 14. For-In Loop (for objects)
console.log("14. For-In Loop");
var car = {
  make: "Toyota",
  model: "Camry",
  year: 2020,
};
console.log("Car properties:");
for (var prop in car) {
  console.log(`  ${prop}: ${car[prop as keyof typeof car]}`);
}
console.log();

// 15. Try-Catch Error Handling
console.log("15. Try-Catch Error Handling");
try {
  var result = parseFloat("invalid");
  if (isNaN(result)) {
    throw new Error("Invalid number");
  }
} catch (e) {
  console.log(`  Error caught: ${(e as Error).message}`);
}
console.log();

// 16. Typeof Operator
console.log("16. Typeof Operator");
console.log(`typeof "string": ${typeof "string"}`);
console.log(`typeof 42: ${typeof 42}`);
console.log(`typeof true: ${typeof true}`);
console.log(`typeof undefined: ${typeof undefined}`);
console.log(`typeof null: ${typeof null}`);
console.log(`typeof {}: ${typeof {}}`);
console.log(`typeof []: ${typeof []}`);
console.log(`typeof function() {}: ${typeof function () {}}\n`);

// 17. instanceof Operator
console.log("17. instanceof Operator");
var date = new Date();
var arr = [1, 2, 3];
console.log(`date instanceof Date: ${date instanceof Date}`);
console.log(`arr instanceof Array: ${arr instanceof Array}`);
console.log(`arr instanceof Object: ${arr instanceof Array}\n`);

// 18. Math Object
console.log("18. Math Object");
console.log(`Math.PI: ${Math.PI}`);
console.log(`Math.round(4.7): ${Math.round(4.7)}`);
console.log(`Math.floor(4.9): ${Math.floor(4.9)}`);
console.log(`Math.ceil(4.1): ${Math.ceil(4.1)}`);
console.log(`Math.abs(-5): ${Math.abs(-5)}`);
console.log(`Math.max(1, 5, 3): ${Math.max(1, 5, 3)}`);
console.log(`Math.random(): ${Math.random().toFixed(4)}\n`);

// 19. Date Object
console.log("19. Date Object");
var now = new Date();
console.log(`Current date: ${now.toDateString()}`);
console.log(`Current time: ${now.toTimeString()}`);
console.log(`Year: ${now.getFullYear()}`);
console.log(`Month: ${now.getMonth() + 1}`);
console.log(`Date: ${now.getDate()}\n`);

// 20. Global Functions
console.log("20. Global Functions");
console.log(`parseInt("42"): ${parseInt("42")}`);
console.log(`parseFloat("3.14"): ${parseFloat("3.14")}`);
console.log(`isNaN("hello"): ${isNaN(Number("hello"))}`);
console.log(`isFinite(999999): ${isFinite(999999)}`);
console.log(
  `encodeURIComponent("hello world"): ${encodeURIComponent("hello world")}`,
);
console.log(
  `decodeURIComponent("hello%20world"): ${decodeURIComponent("hello%20world")}\n`,
);

// 21. Constructor Functions
console.log("21. Constructor Functions");
interface AnimalInterface {
  name: string;
  speak(): string;
}
interface AnimalConstructor {
  new (name: string): AnimalInterface;
}
const AnimalConstructor = function (this: AnimalInterface, name: string) {
  this.name = name;
  this.speak = function () {
    return this.name + " makes a sound";
  };
} as unknown as AnimalConstructor;
const dog = new AnimalConstructor("Dog");
console.log(dog.speak());
console.log();

// 22. Prototype
console.log("22. Prototype");
interface PersonInterface {
  name: string;
  greet(): string;
}
interface PersonConstructor {
  new (name: string): PersonInterface;
  prototype: PersonInterface;
}
const PersonConstructorFn = function (this: PersonInterface, name: string) {
  this.name = name;
} as unknown as PersonConstructor;
PersonConstructorFn.prototype.greet = function (this: PersonInterface) {
  return "Hello, I'm " + this.name;
};
const person1 = new PersonConstructorFn("Alice");
console.log(person1.greet());
console.log();

// 23. this Keyword
console.log("23. this Keyword");
interface CarInterface {
  brand: string;
  getBrand(): string;
}
const car2: CarInterface = {
  brand: "Honda",
  getBrand: function (this: CarInterface) {
    return this.brand;
  },
};
console.log(`Car brand: ${car2.getBrand()}`);
console.log();

// 24. Scope and Closures
console.log("24. Closures");
function outerFunction(x: number) {
  return function innerFunction(y: number) {
    return x + y;
  };
}
var add5 = outerFunction(5);
console.log(`add5(3): ${add5(3)}`);
console.log();

// 25. Arguments Object
console.log("25. Arguments Object");
function sumAll(...args: number[]): number {
  var sum = 0;
  for (var i = 0; i < args.length; i++) {
    sum += args[i];
  }
  return sum;
}
console.log(`sumAll(1, 2, 3, 4, 5): ${sumAll(1, 2, 3, 4, 5)}`);
console.log();

// 26. Logical Operators
console.log("26. Logical Operators");
var a = true;
var b = false;
console.log(`a && b: ${a && b}`);
console.log(`a || b: ${a || b}`);
console.log(`!a: ${!a}`);
console.log();

// 27. Comparison Operators
console.log("27. Comparison Operators");
// @ts-ignore - Intentional comparison for demonstration
console.log(`5 == "5": ${5 == "5"}`);
// @ts-ignore - Intentional comparison for demonstration
console.log(`5 === "5": ${5 === "5"}`);
// @ts-ignore - Intentional comparison for demonstration
console.log(`5 != "5": ${5 != "5"}`);
// @ts-ignore - Intentional comparison for demonstration
console.log(`5 !== "5": ${5 !== "5"}`);
console.log(`5 > 3: ${5 > 3}`);
console.log(`5 < 3: ${5 < 3}\n`);

// 28. Ternary Operator
console.log("28. Ternary Operator");
var age2 = 20;
var canVote = age2 >= 18 ? "Yes" : "No";
console.log(`Can vote (age ${age2}): ${canVote}\n`);

// 29. eval() Function
console.log("29. eval() Function (use with caution)");
var expression = "2 + 3 * 4";
var evalResult = eval(expression);
console.log(`eval("${expression}"): ${evalResult}\n`);

// 30. void Operator
console.log("30. void Operator");
var voidResult = void (4 + 5);
console.log(`void (4 + 5): ${voidResult}`);
console.log();

// 31. delete Operator
console.log("31. delete Operator");
var obj: { a: number; b?: number; c: number } = { a: 1, b: 2, c: 3 };
console.log(`Before delete: ${JSON.stringify(obj)}`);
delete obj.b;
console.log(`After delete obj.b: ${JSON.stringify(obj)}\n`);

// 32. typeof and instanceof with null
console.log("32. Null and Undefined quirks");
console.log(`null == undefined: ${null == undefined}`);
console.log(`null === undefined: ${null === undefined}`);
console.log();

// 33. Number Methods
console.log("33. Number Methods");
var num2 = 123.456;
console.log(`toFixed(2): ${num2.toFixed(2)}`);
console.log(`toPrecision(4): ${num2.toPrecision(4)}`);
console.log(`toString(): ${num2.toString()}\n`);

// 34. String Methods (ES3)
console.log("34. String Methods (ES3)");
var str2 = "   Hello World   ";
console.log(`Original: "${str2}"`);
console.log(`trim(): "${str2.replace(/^\s+|\s+$/g, "")}"`); // ES3 way to trim
console.log(`charAt(0): "${str2.charAt(0)}"`);
console.log(`charCodeAt(0): ${str2.charCodeAt(0)}`);
console.log(`split(" "): ${str2.trim().split(" ").join(", ")}\n`);

// 35. Global Objects
console.log("35. Built-in Global Objects");
console.log(`NaN: ${NaN}`);
console.log(`Infinity: ${Infinity}`);
console.log(`undefined: ${undefined}\n`);

console.log("=== End of ES3 Examples ===");
})();
