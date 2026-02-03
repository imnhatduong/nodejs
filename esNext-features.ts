// ES2016-ES2023 Features Examples in TypeScript

console.log("=== ES2016-ES2023 Features Examples ===\n");

// Wrap everything in an IIFE to avoid global scope pollution
(function () {
  // ========== ES2016 (ES7) ==========

  console.log("--- ES2016 (ES7) ---\n");

  // 1. Array.prototype.includes()
  console.log("1. Array.prototype.includes() (ES2016)");
  const arrIncludes = [1, 2, 3, 4, 5];
  console.log(`Array: [${arrIncludes}]`);
  console.log(`Includes 3: ${arrIncludes.includes(3)}`);
  console.log(`Includes 6: ${arrIncludes.includes(6)}`);
  console.log(`Includes NaN: ${[NaN].includes(NaN)}\n`);

  // 2. Exponentiation Operator (**)
  console.log("2. Exponentiation Operator ** (ES2016)");
  console.log(`2 ** 3: ${2 ** 3}`);
  console.log(`10 ** -2: ${10 ** -2}`);
  console.log(`2 ** 3 ** 2: ${2 ** (3 ** 2)}`); // Right-to-left: 2 ** (3 ** 2) = 2 ** 9 = 512
  console.log();

  // ========== ES2017 (ES8) ==========

  console.log("--- ES2017 (ES8) ---\n");

  // 3. Async/Await
  console.log("3. Async/Await (ES2017)");
  async function fetchUserData() {
    console.log("  Fetching user data...");
    // Simulating async operation
    await new Promise((resolve) => setTimeout(resolve, 100));
    console.log("  User data received!");
    return { id: 1, name: "John Doe" };
  }
  fetchUserData();
  console.log();

  // 4. Object.values()
  console.log("4. Object.values() (ES2017)");
  const objValues = { a: 1, b: 2, c: 3 };
  console.log(`Object:`, objValues);
  console.log(`Values: [${Object.values(objValues)}]\n`);

  // 5. Object.entries()
  console.log("5. Object.entries() (ES2017)");
  const objEntries = { name: "Alice", age: 25, city: "NYC" };
  console.log(`Object:`, objEntries);
  console.log(`Entries:`);
  for (const [key, value] of Object.entries(objEntries)) {
    console.log(`  [${key}]: ${value}`);
  }
  console.log();

  // 6. String.prototype.padStart()
  console.log("6. String.prototype.padStart() (ES2017)");
  console.log(`"5".padStart(3, "0"): "${"5".padStart(3, "0")}"`);
  console.log(`"cat".padStart(5, "."): "${"cat".padStart(5, ".")}"\n`);

  // 7. String.prototype.padEnd()
  console.log("7. String.prototype.padEnd() (ES2017)");
  console.log(`"5".padEnd(3, "0"): "${"5".padEnd(3, "0")}"`);
  console.log(`"cat".padEnd(5, "."): "${"cat".padEnd(5, ".")}"\n`);

  // 8. Object.getOwnPropertyDescriptors()
  console.log("8. Object.getOwnPropertyDescriptors() (ES2017)");
  const objDescriptors = {
    name: "Alice",
    get age() {
      return 25;
    },
  };
  const descriptors = Object.getOwnPropertyDescriptors(objDescriptors);
  console.log(`Descriptors:`, descriptors);
  console.log();

  // 9. Trailing commas in function parameters
  console.log("9. Trailing commas in function parameters (ES2017)");
  function sumES2017(a: number, b: number, c?: number) {
    return a + b + (c || 0);
  }
  console.log(`sumES2017(1, 2,): ${sumES2017(1, 2)}`);
  console.log(`sumES2017(1, 2, 3,): ${sumES2017(1, 2, 3)}`);
  console.log();

  // 10. SharedArrayBuffer and Atomics
  console.log("10. SharedArrayBuffer and Atomics (ES2017)");
  console.log("SharedArrayBuffer enables shared memory between workers");
  console.log("Atomics provides operations for safe concurrent access");
  console.log("Note: Requires specific security headers (COOP/COEP)");
  console.log();

  // ========== ES2018 (ES9) ==========

  console.log("--- ES2018 (ES9) ---\n");

  // 11. Async Iterators
  console.log("11. Async Iterators (ES2018)");
  async function asyncIteratorExample() {
    console.log("  Async iteration example:");
    const asyncIterable = {
      async *[Symbol.asyncIterator]() {
        yield 1;
        yield 2;
        yield 3;
      },
    };
    for await (const num of asyncIterable) {
      console.log(`    ${num}`);
    }
  }
  asyncIteratorExample();
  console.log();

  // 12. Object Rest Properties
  console.log("12. Object Rest Properties (ES2018)");
  const originalObj = { a: 1, b: 2, c: 3 };
  const { a: aValue, ...rest } = originalObj;
  console.log(`Original:`, originalObj);
  console.log(`Extracted 'a': ${aValue}`);
  console.log(`Rest:`, rest);
  console.log();

  // 13. Object Spread Properties
  console.log("13. Object Spread Properties (ES2018)");
  const obj1 = { a: 1, b: 2 };
  const obj2 = { c: 3, d: 4 };
  const mergedObj = { ...obj1, ...obj2 };
  console.log(`Merged:`, mergedObj);
  console.log();

  // 14. Promise.prototype.finally()
  console.log("14. Promise.prototype.finally() (ES2018)");
  Promise.resolve("Success!")
    .then((value) => console.log(`  Then: ${value}`))
    .catch((error) => console.log(`  Catch: ${error}`))
    .finally(() => console.log("  Finally: Cleanup!"));
  console.log();

  // 15. RegExp improvements: Named capture groups
  console.log("15. Named capture groups (ES2018)");
  const dateRegex = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/;
  const match = dateRegex.exec("2023-12-25");
  if (match) {
    console.log(`  Full match: ${match[0]}`);
    console.log(`  Year: ${match.groups?.year}`);
    console.log(`  Month: ${match.groups?.month}`);
    console.log(`  Day: ${match.groups?.day}`);
  }
  console.log();

  // 16. RegExp improvements: Lookbehind assertions
  console.log("16. Lookbehind assertions (ES2018)");
  console.log(`  Positive lookbehind:`);
  console.log(
    `    "1 apple and 2 oranges" matches /(?<=\\d+) apple/: ${/(?<=\d+) apple/.test(
      "1 apple and 2 oranges",
    )}`,
  );
  console.log(`  Negative lookbehind:`);
  console.log(
    `    "apple and oranges" matches /(?<!\\d+) apple/: ${/(?<!\d+) apple/.test(
      "apple and oranges",
    )}`,
  );
  console.log();

  // 17. RegExp improvements: dotAll mode
  console.log("17. RegExp dotAll mode (ES2018)");
  console.log(`  /./ matches newline: ${/./.test("\n")}`);
  console.log(`  /./s matches newline: ${/./s.test("\n")}`);
  console.log();

  // 18. RegExp improvements: Unicode property escapes
  console.log("18. Unicode property escapes (ES2018)");
  console.log(
    `  \\p{Script=Greek} matches "α": ${/\p{Script=Greek}/u.test("α")}`,
  );
  console.log(`  \\p{Letter} matches "A": ${/\p{Letter}/u.test("A")}`);
  console.log();

  // ========== ES2019 (ES10) ==========

  console.log("--- ES2019 (ES10) ---\n");

  // 19. Array.prototype.flat()
  console.log("19. Array.prototype.flat() (ES2019)");
  const nestedArr = [1, [2, [3, [4, 5]]]];
  console.log(`Nested: ${JSON.stringify(nestedArr)}`);
  console.log(`flat(1): ${JSON.stringify(nestedArr.flat(1))}`);
  console.log(`flat(2): ${JSON.stringify(nestedArr.flat(2))}`);
  console.log(`flat(Infinity): ${JSON.stringify(nestedArr.flat(Infinity))}`);
  console.log();

  // 20. Array.prototype.flatMap()
  console.log("20. Array.prototype.flatMap() (ES2019)");
  const arrFlatMap = [1, 2, 3];
  const mapped = arrFlatMap.flatMap((x) => [x, x * 2]);
  console.log(`Original: [${arrFlatMap}]`);
  console.log(`flatMap(x => [x, x*2]): [${mapped}]`);
  console.log();

  // 21. Object.fromEntries()
  console.log("21. Object.fromEntries() (ES2019)");
  const entriesArr = [
    ["a", 1],
    ["b", 2],
    ["c", 3],
  ];
  const objFromEntries = Object.fromEntries(entriesArr);
  console.log(`Entries:`, entriesArr);
  console.log(`Object:`, objFromEntries);
  console.log();

  // 22. String.prototype.trimStart()
  console.log("22. String.prototype.trimStart() (ES2019)");
  const strStart = "   Hello World   ";
  console.log(`Original: "${strStart}"`);
  console.log(`trimStart(): "${strStart.trimStart()}"`);
  console.log();

  // 23. String.prototype.trimEnd()
  console.log("23. String.prototype.trimEnd() (ES2019)");
  console.log(`Original: "${strStart}"`);
  console.log(`trimEnd(): "${strStart.trimEnd()}"`);
  console.log();

  // 24. Optional catch binding
  console.log("24. Optional catch binding (ES2019)");
  try {
    throw new Error("Something went wrong");
  } catch {
    console.log("  Error caught (no parameter needed)");
  }
  console.log();

  // 25. Symbol.prototype.description
  console.log("25. Symbol.prototype.description (ES2019)");
  const symDesc = Symbol("My symbol");
  console.log(`Symbol: ${symDesc.toString()}`);
  console.log(`Description: ${symDesc.description}`);
  console.log();

  // 26. JSON improvements: well-formed JSON.stringify()
  console.log("26. Well-formed JSON.stringify() (ES2019)");
  console.log(
    `JSON.stringify('\\ud834\\udf06'): ${JSON.stringify("\ud834\udf06")}`,
  );
  console.log();

  // 27. Function.prototype.toString() revision
  console.log("27. Function.prototype.toString() revision (ES2019)");
  function exampleFunction() {
    return "example";
  }
  console.log(
    `Function toString: ${exampleFunction.toString().includes("exampleFunction")}`,
  );
  console.log();

  // ========== ES2020 (ES11) ==========

  console.log("--- ES2020 (ES11) ---\n");

  // 28. Optional Chaining (?.)
  console.log("28. Optional Chaining ?. (ES2020)");
  interface UserES2020 {
    name: string;
    address?: {
      street?: string;
      city?: string;
    };
  }
  const userES2020: UserES2020 = { name: "John" };
  console.log(`user.address?.city: ${userES2020.address?.city ?? "undefined"}`);
  console.log(
    `user.address?.street?.toUpperCase(): ${userES2020.address?.street?.toUpperCase() ?? "undefined"}`,
  );
  console.log();

  // 29. Nullish Coalescing Operator (??)
  console.log("29. Nullish Coalescing Operator ?? (ES2020)");
  const val1 = null;
  const val2 = undefined;
  const val3 = 0;
  const val4 = "";
  const val5 = false;
  console.log(`null ?? "default": ${val1 ?? "default"}`);
  console.log(`undefined ?? "default": ${val2 ?? "default"}`);
  console.log(`0 ?? "default": ${val3 ?? "default"}`);
  console.log(`"" ?? "default": ${val4 ?? "default"}`);
  console.log(`false ?? "default": ${val5 ?? "default"}`);
  console.log();

  // 30. Logical Assignment Operators (&&=, ||=, ??=)
  console.log("30. Logical Assignment Operators (ES2020)");
  let a = 5;
  let b = null;
  a &&= 10;
  b ??= 20;
  console.log(`a &&= 10 (a was 5): ${a}`);
  console.log(`b ??= 20 (b was null): ${b}`);
  console.log();

  // 31. Promise.allSettled()
  console.log("31. Promise.allSettled() (ES2020)");
  const p1 = Promise.resolve(1);
  const p2 = Promise.reject(new Error("Failed"));
  const p3 = Promise.resolve(3);
  Promise.allSettled([p1, p2, p3]).then((results) => {
    console.log("  allSettled results:");
    results.forEach((result, i) => {
      if (result.status === "fulfilled") {
        console.log(`    Promise ${i + 1}: ${result.value}`);
      } else {
        console.log(`    Promise ${i + 1}: ${result.reason.message}`);
      }
    });
  });
  console.log();

  // 32. String.prototype.matchAll()
  console.log("32. String.prototype.matchAll() (ES2020)");
  const strMatchAll = "test1test2test3";
  const regex = /t(e)(st(\d))/g;
  for (const match of strMatchAll.matchAll(regex)) {
    console.log(`  Match: ${match[0]}, Groups: ${match.slice(1).join(", ")}`);
  }
  console.log();

  // 33. BigInt
  console.log("33. BigInt (ES2020)");
  const bigIntValue = 9007199254740991n;
  const bigIntValue2 = 9007199254740992n;
  console.log(`BigInt: ${bigIntValue}`);
  console.log(`BigInt addition: ${bigIntValue + 1n}`);
  console.log(`BigInt comparison: ${bigIntValue < bigIntValue2}`);
  console.log();

  // 34. Dynamic import()
  console.log("34. Dynamic import() (ES2020)");
  console.log("  const module = await import('./module');");
  console.log("  Note: Used for code splitting and lazy loading");
  console.log();

  // 35. globalThis
  console.log("35. globalThis (ES2020)");
  console.log(`globalThis === global: ${globalThis === global}`);
  console.log(
    `globalThis === window (browser): ${typeof window !== "undefined" ? globalThis === window : "N/A"}`,
  );
  console.log();

  // 36. Module namespace exports
  console.log("36. Module namespace exports (ES2020)");
  console.log("  export * as utils from './utils';");
  console.log();

  // ========== ES2021 (ES12) ==========

  console.log("--- ES2021 (ES12) ---\n");

  // 37. String.prototype.replaceAll()
  console.log("37. String.prototype.replaceAll() (ES2021)");
  const strReplaceAll = "aabbcc";
  console.log(`Original: "${strReplaceAll}"`);
  console.log(`replaceAll("a", "x"): "${strReplaceAll.replaceAll("a", "x")}"`);
  console.log(`replaceAll("b", "y"): "${strReplaceAll.replaceAll("b", "y")}"`);
  console.log();

  // 38. Promise.any()
  console.log("38. Promise.any() (ES2021)");
  const pAny1 = Promise.reject(new Error("Failed 1"));
  const pAny2 = Promise.reject(new Error("Failed 2"));
  const pAny3 = Promise.resolve("Success!");
  Promise.any([pAny1, pAny2, pAny3])
    .then((value) => console.log(`  First fulfilled: ${value}`))
    .catch((error: AggregateError) =>
      console.log(`  All failed: ${error.message}`),
    );
  console.log();

  // 39. AggregateError
  console.log("39. AggregateError (ES2021)");
  console.log("  New error type for Promise.any() when all promises reject");
  console.log();

  // 40. Logical Assignment Operators (??=, &&=, ||=)
  console.log("40. Logical Assignment Operators (ES2021)");
  let x = null;
  let y = 5;
  x ??= "default";
  y &&= 10;
  console.log(`x ??= "default" (x was null): ${x}`);
  console.log(`y &&= 10 (y was 5): ${y}`);
  console.log();

  // 41. Numeric Separators
  console.log("41. Numeric Separators (ES2021)");
  const billion = 1_000_000_000;
  const bytes = 0xff_ff_ff_ff;
  console.log(`Billion: ${billion}`);
  console.log(`Bytes: ${bytes}`);
  console.log();

  // 42. WeakRef
  console.log("42. WeakRef (ES2021)");
  console.log("  WeakRef holds a weak reference to an object");
  console.log("  Useful for caching and managing large objects");
  console.log();

  // 43. FinalizationRegistry
  console.log("43. FinalizationRegistry (ES2021)");
  console.log(
    "  Registry for cleanup callbacks when objects are garbage collected",
  );
  console.log();

  // ========== ES2022 (ES13) ==========

  console.log("--- ES2022 (ES13) ---\n");

  // 44. Top-level await
  console.log("44. Top-level await (ES2022)");
  console.log("  await can now be used at the top level of modules");
  console.log();

  // 45. Class Fields
  console.log("45. Class Fields (ES2022)");
  class ClassWithFields {
    publicField = "public";
    #privateField = "private";

    getPrivateField() {
      return this.#privateField;
    }
  }
  const instance = new ClassWithFields();
  console.log(`Public field: ${instance.publicField}`);
  console.log(`Private field: ${instance.getPrivateField()}`);
  console.log();

  // 46. Private Methods and Getters/Setters
  console.log("46. Private Methods (ES2022)");
  class ClassWithPrivateMethod {
    #privateMethod() {
      return "secret";
    }

    revealSecret() {
      return this.#privateMethod();
    }
  }
  const instance2 = new ClassWithPrivateMethod();
  console.log(`Private method result: ${instance2.revealSecret()}`);
  console.log();

  // 47. Static Class Fields
  console.log("47. Static Class Fields (ES2022)");
  class ClassWithStaticField {
    static staticField = "static value";
    static #staticPrivateField = "private static";

    static getStaticPrivate() {
      return this.#staticPrivateField;
    }
  }
  console.log(`Static field: ${ClassWithStaticField.staticField}`);
  console.log(`Static private: ${ClassWithStaticField.getStaticPrivate()}`);
  console.log();

  // 48. Static initialization blocks
  console.log("48. Static Initialization Blocks (ES2022)");
  class ClassWithInitBlock {
    static prop;
    static {
      this.prop = "initialized in static block";
    }
  }
  console.log(`Static init: ${ClassWithInitBlock.prop}`);
  console.log();

  // 49. Private Brand Checks
  console.log("49. Private Brand Checks (ES2022)");
  class WithPrivateBrand {
    #private;
    constructor(value: string) {
      this.#private = value;
    }

    static isInstance(obj: any): obj is WithPrivateBrand {
      return #private in obj;
    }
  }
  const instanceWithPrivate = new WithPrivateBrand("test");
  console.log(
    `Has private brand: ${WithPrivateBrand.isInstance(instanceWithPrivate)}`,
  );
  console.log();

  // 50. Ergonomic brand checks for private fields
  console.log("50. Ergonomic Brand Checks (ES2022)");
  console.log("  #field in object - checks if object has private field");
  console.log();

  // 51. Array.prototype.at()
  console.log("51. Array.prototype.at() (ES2022)");
  const arrAt = [10, 20, 30, 40, 50];
  console.log(`Array: [${arrAt}]`);
  console.log(`at(0): ${arrAt.at(0)}`);
  console.log(`at(-1): ${arrAt.at(-1)}`);
  console.log(`at(-2): ${arrAt.at(-2)}`);
  console.log();

  // 52. RegExp Match Indices (/d flag)
  console.log("52. RegExp Match Indices (ES2022)");
  const regexWithIndices = /test(?<indices>\d)/dg;
  const strWithIndices = "test1test2";
  const matchesWithIndices = [...strWithIndices.matchAll(regexWithIndices)];
  console.log(`Match with indices:`, matchesWithIndices[0]?.indices);
  console.log();

  // 53. Object.hasOwn()
  console.log("53. Object.hasOwn() (ES2022)");
  const objHasOwn = { name: "Alice" };
  console.log(
    `Object.hasOwn(objHasOwn, "name"): ${Object.hasOwn(objHasOwn, "name")}`,
  );
  console.log(
    `Object.hasOwn(objHasOwn, "age"): ${Object.hasOwn(objHasOwn, "age")}`,
  );
  console.log();

  // 54. Class Static Block
  console.log("54. Class Static Block (ES2022)");
  // See example #48 above
  console.log();

  // 55. Cause on Intl.Segmenter
  console.log("55. Intl.Segmenter (ES2022)");
  const segmenter = new Intl.Segmenter("en", { granularity: "word" });
  const segments = segmenter.segment("Hello world");
  console.log("  Segments of 'Hello world':");
  for (const { segment, isWordLike } of segments) {
    if (isWordLike) {
      console.log(`    - "${segment}" (word-like)`);
    }
  }
  console.log();

  // ========== ES2023 (ES14) ==========

  console.log("--- ES2023 (ES14) ---\n");

  // 56. Array.prototype.toSorted()
  console.log("56. Array.prototype.toSorted() (ES2023)");
  const arrToSort = [3, 1, 4, 1, 5, 9, 2, 6];
  console.log(`Original: [${arrToSort}]`);
  console.log(`toSorted(): [${arrToSort.toSorted((a, b) => a - b)}]`);
  console.log(`Original unchanged: [${arrToSort}]`);
  console.log();

  // 57. Array.prototype.toReversed()
  console.log("57. Array.prototype.toReversed() (ES2023)");
  const arrToReverse = [1, 2, 3, 4, 5];
  console.log(`Original: [${arrToReverse}]`);
  console.log(`toReversed(): [${arrToReverse.toReversed()}]`);
  console.log(`Original unchanged: [${arrToReverse}]`);
  console.log();

  // 58. Array.prototype.with()
  console.log("58. Array.prototype.with() (ES2023)");
  const arrWith = [1, 2, 3, 4, 5];
  console.log(`Original: [${arrWith}]`);
  console.log(`with(2, 99): [${arrWith.with(2, 99)}]`);
  console.log(`Original unchanged: [${arrWith}]`);
  console.log();

  // 59. Array.prototype.toSpliced()
  console.log("59. Array.prototype.toSpliced() (ES2023)");
  const arrToSplice = [1, 2, 3, 4, 5];
  console.log(`Original: [${arrToSplice}]`);
  console.log(`toSpliced(2, 1): [${arrToSplice.toSpliced(2, 1)}]`);
  console.log(`toSpliced(2, 0, 99): [${arrToSplice.toSpliced(2, 0, 99)}]`);
  console.log(`Original unchanged: [${arrToSplice}]`);
  console.log();

  // 60. Find from last
  console.log("60. Array.prototype.findLast() (ES2023)");
  const arrFindLast = [1, 2, 3, 4, 5];
  const lastEven = arrFindLast.findLast((num) => num % 2 === 0);
  console.log(`Array: [${arrFindLast}]`);
  console.log(`findLast(x => x % 2 === 0): ${lastEven}`);
  console.log();

  // 61. Array.prototype.findLastIndex()
  console.log("61. Array.prototype.findLastIndex() (ES2023)");
  const lastEvenIndex = arrFindLast.findLastIndex((num) => num % 2 === 0);
  console.log(`findLastIndex(x => x % 2 === 0): ${lastEvenIndex}`);
  console.log();

  // 62. Hashbang Grammar
  console.log("62. Hashbang Grammar (ES2023)");
  console.log("  #!/usr/bin/env node");
  console.log("  Scripts can now start with #! for Unix shebang");
  console.log();

  // 63. Symbols as WeakMap keys
  console.log("63. Symbols as WeakMap keys (ES2023)");
  const weakMapWithSymbol = new WeakMap();
  const symKey = Symbol("key");
  const objForWeakMap = { value: 42 };
  weakMapWithSymbol.set(symKey, objForWeakMap);
  console.log("  Symbols can now be used as WeakMap keys");
  console.log();

  // 64. Change Array by copy
  console.log("64. Change Array by Copy Methods (ES2023)");
  console.log("  toSorted(), toReversed(), with(), toSpliced()");
  console.log("  All return new arrays without modifying originals");
  console.log();

  // ========== Additional Modern Features ==========

  console.log("--- Additional Modern Features ---\n");

  // 65. Temporal API (Stage 3 - upcoming)
  console.log("65. Temporal API (Proposal - Stage 3)");
  console.log("  Modern date/time API (not yet standardized)");
  console.log("  const now = Temporal.Now.plainDateTimeISO();");
  console.log();

  // 66. Decorators (Stage 3 - upcoming)
  console.log("66. Decorators (Proposal - Stage 3)");
  console.log("  @decorator");
  console.log("  class MyClass {}");
  console.log();

  // 67. Iterator Helpers (Stage 3 - upcoming)
  console.log("67. Iterator Helpers (Proposal - Stage 3)");
  console.log("  map(), filter(), take(), drop() on iterators");
  console.log();

  // Wait for async operations
  setTimeout(() => {
    console.log("=== End of ES2016-ES2023 Examples ===");
    console.log("})();"); // Close IIFE
  }, 500);
})();
