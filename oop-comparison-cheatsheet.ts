// ========================================
// OOP COMPARISON CHEATSHEET
// Interface vs Abstract Class vs Concrete Class
// ========================================

console.log("=== Interface vs Abstract Class vs Concrete Class ===\n");

// ========================================
// 1. INTERFACE - The Contract
// ========================================

/**
 * INTERFACE = "WHAT" (No Implementation)
 *
 * Characteristics:
 * - ✓ Defines method signatures (no body)
 * - ✓ Can define properties
 * - ✓ Can extend multiple interfaces
 * - ✗ Cannot have implementation
 * - ✗ Cannot have constructors
 * - ✗ Cannot be instantiated
 *
 * Use Case: Define a contract/API
 */

// Example 1: Simple Interface
interface IAnimal {
  name: string;
  makeSound(): string; // No implementation
}

// Example 2: Interface extending multiple interfaces
interface IFlyable {
  fly(): void;
}

interface ISwimmable {
  swim(): void;
}

interface ISuperhero extends IFlyable, ISwimmable {
  saveTheWorld(): void;
}

// Example 3: Generic Interface
interface IRepository<T> {
  findById(id: number): T | undefined;
  save(entity: T): void;
}

// ========================================
// 2. ABSTRACT CLASS - The Partial Implementation
// ========================================

/**
 * ABSTRACT CLASS = "WHAT" + SOME "HOW" (Partial Implementation)
 *
 * Characteristics:
 * - ✓ Can have abstract methods (no body)
 * - ✓ Can have concrete methods (with body)
 * - ✓ Can have properties
 * - ✓ Can have constructors
 * - ✓ Can extend ONE class
 * - ✓ Can implement multiple interfaces
 * - ✗ Cannot be instantiated
 *
 * Use Case: Share code among related classes
 */

// Example 1: Abstract Class with Abstract + Concrete Methods
abstract class Animal implements IAnimal {
  public name: string;
  protected age: number;

  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
  }

  // Abstract method - must be implemented by child classes
  abstract makeSound(): string;

  // Concrete method - implementation provided
  sleep(): string {
    return `${this.name} is sleeping... Zzz`;
  }

  // Concrete method using abstract method
  introduce(): string {
    return `This is ${this.name} and it says "${this.makeSound()}"`;
  }
}

// ========================================
// 3. CONCRETE CLASS - The Full Implementation
// ========================================

/**
 * CONCRETE CLASS = "WHAT" + ALL "HOW" (Full Implementation)
 *
 * Characteristics:
 * - ✓ All methods implemented
 * - ✓ Can have properties
 * - ✓ Can have constructors
 * - ✓ Can extend ONE class
 * - ✓ Can implement multiple interfaces
 * - ✓ Can be instantiated
 * - ✓ Can override parent methods
 *
 * Use Case: Create actual objects
 */

// Example 1: Concrete Class extending Abstract Class
class Dog extends Animal {
  private breed: string;

  constructor(name: string, age: number, breed: string) {
    super(name, age);
    this.breed = breed;
  }

  // Must implement abstract method
  makeSound(): string {
    return "Woof! Woof!";
  }

  // Additional method
  fetch(): string {
    return `${this.name} fetches the ball!`;
  }

  // Override parent method
  sleep(): string {
    return `${this.name} (a ${this.breed}) is sleeping... Zzz`;
  }
}

// Example 2: Concrete Class implementing Interface directly
class Cat implements IAnimal {
  public name: string;
  private lives: number;

  constructor(name: string) {
    this.name = name;
    this.lives = 9;
  }

  makeSound(): string {
    return "Meow!";
  }

  // Additional method
  scratch(): string {
    return `${this.name} scratches!`;
  }
}

// ========================================
// 4. PRACTICAL EXAMPLES
// ========================================

console.log("--- Creating Objects ---\n");

// Create concrete class instances
const dog = new Dog("Buddy", 3, "Golden Retriever");
const cat = new Cat("Whiskers");

console.log("DOG:");
console.log(`  Name: ${dog.name}`);
console.log(`  Sound: ${dog.makeSound()}`);
console.log(`  Sleep: ${dog.sleep()}`);
console.log(`  Fetch: ${dog.fetch()}`);
console.log(`  Introduce: ${dog.introduce()}\n`);

console.log("CAT:");
console.log(`  Name: ${cat.name}`);
console.log(`  Sound: ${cat.makeSound()}`);
console.log(`  Scratch: ${cat.scratch()}\n`);

// ========================================
// 5. POLYMORPHISM IN ACTION
// ========================================

console.log("--- Polymorphism ---\n");

// Array of different animals (polymorphism)
const animals: IAnimal[] = [dog, cat];

console.log("All animals making sounds:");
animals.forEach((animal) => {
  console.log(`  ${animal.name}: ${animal.makeSound()}`);
});

console.log("\nAll animals as Animal class:");
const animalsAsAnimal: Animal[] = [dog];
animalsAsAnimal.forEach((animal) => {
  console.log(`  ${animal.introduce()}`);
  console.log(`  ${animal.sleep()}`);
});

// ========================================
// 6. COMPARISON TABLE
// ========================================

console.log("\n--- Quick Comparison ---\n");

console.log("┌──────────────────┬──────────────┬────────────────┬──────────────┐");
console.log("│ Feature          │ Interface    │ Abstract Class │ Concrete     │");
console.log("├──────────────────┼──────────────┼────────────────┼──────────────┤");
console.log("│ Implementation   │ None         │ Partial        │ Full         │");
console.log("│ Instantiable     │ No           │ No             │ Yes          │");
console.log("│ Constructor      │ No           │ Yes            │ Yes          │");
console.log("│ Properties       │ No           │ Yes            │ Yes          │");
console.log("│ Methods          │ Signatures   │ Both           │ Both         │");
console.log("│ Extends          │ Interfaces   │ One class      │ One class    │");
console.log("│ Implements       │ N/A          │ Interfaces     │ Interfaces   │");
console.log("│ Purpose          │ Contract     │ Base Code      │ Objects      │");
console.log("└──────────────────┴──────────────┴────────────────┴──────────────┘");

// ========================================
// 7. WHEN TO USE WHAT
// ========================================

console.log("\n--- When to Use What ---\n");

console.log("✅ USE INTERFACE when:");
console.log("  1. Defining data structures");
console.log("  2. Creating API contracts");
console.log("  3. Need multiple inheritance");
console.log("  4. Working with unrelated classes");
console.log("  Example: interface IUser { id: number; name: string; }\n");

console.log("✅ USE ABSTRACT CLASS when:");
console.log("  1. Sharing code among related classes");
console.log("  2. Providing partial implementation");
console.log("  3. Defining common behavior + state");
console.log("  4. Single inheritance is enough");
console.log("  Example: abstract class BaseModel { id: number; save(); }\n");

console.log("✅ USE CONCRETE CLASS when:");
console.log("  1. Ready to create objects");
console.log("  2. All methods implemented");
console.log("  3. Need actual instances");
console.log("  Example: class User extends BaseModel { ... }\n");

// ========================================
// 8. KEY OOP PRINCIPLES DEMONSTRATED
// ========================================

console.log("--- OOP Principles ---\n");

console.log("1. ENCAPSULATION:");
console.log("   private: Only within class");
console.log("   protected: Within class + children");
console.log("   public: Everywhere\n");

console.log("2. INHERITANCE:");
console.log("   class Dog extends Animal");
console.log("   Dog inherits all public/protected members\n");

console.log("3. POLYMORPHISM:");
console.log("   Same method, different behaviors:");
console.log("   dog.makeSound() → 'Woof!'");
console.log("   cat.makeSound() → 'Meow!'\n");

console.log("4. ABSTRACTION:");
console.log("   Hide complexity, show only what's needed");
console.log("   animal.sleep() - don't need to know how\n");

console.log("5. COMPOSITION:");
console.log("   Build complex objects from simpler ones");
console.log("   class Car { engine: Engine; wheels: Wheel[]; }\n");

// ========================================
// 9. REAL-WORLD ANALOGY
// ========================================

console.log("--- Real-World Analogy ---\n");

console.log("📋 INTERFACE = Architect's Blueprint");
console.log("   - Shows what to build");
console.log("   - No materials included");
console.log("   - Multiple blueprints possible\n");

console.log("🏠 ABSTRACT CLASS = Partially Built House");
console.log("   - Foundation done");
console.log("   - Walls up");
console.log("   - Interior not finished");
console.log("   - Can customize\n");

console.log("🏡 CONCRETE CLASS = Finished House");
console.log("   - Ready to move in");
console.log("   - Everything complete");
console.log("   - Can use immediately\n");

// ========================================
// 10. DECISION TREE
// ========================================

console.log("--- Decision Tree ---\n");

console.log("Need to define a shape?");
console.log("├─ Yes → Use INTERFACE");
console.log("└─ No → Need to share code?");
console.log("    ├─ Yes → Use ABSTRACT CLASS");
console.log("    └─ No → Need to create objects?");
console.log("        ├─ Yes → Use CONCRETE CLASS");
console.log("        └─ No → Reconsider design\n");

console.log("=== End of Comparison ===\n");
