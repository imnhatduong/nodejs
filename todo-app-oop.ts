// ========================================
// TODO LIST APPLICATION - OOP with TypeScript
// Demonstrating: Interfaces, Abstract Classes, Inheritance, Polymorphism
// ========================================

console.log("=== Todo List Application - OOP TypeScript ===\n");

// ========================================
// 1. INTERFACES
// ========================================

console.log("1. INTERFACES");
console.log("------------------");

/**
 * Interface: A contract that defines the structure of an object
 * - Only describes the shape of data
 * - Cannot contain implementation
 * - Used for type checking
 */

// Basic interface for a Todo item
interface ITodo {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  createdAt: Date;
  completedAt?: Date; // Optional property
}

// Interface for Todo operations (Contract for what a Todo can do)
interface ITodoOperations {
  complete(): void;
  uncomplete(): void;
  getDetails(): string;
}

// Interface for Storage operations
interface IStorage {
  save(key: string, data: any): void;
  load(key: string): any;
  delete(key: string): void;
}

console.log("✓ Interfaces defined: ITodo, ITodoOperations, IStorage\n");

// ========================================
// 2. ABSTRACT CLASSES
// ========================================

console.log("2. ABSTRACT CLASSES");
console.log("---------------------");

/**
 * Abstract Class: Cannot be instantiated directly
 * - Can contain both abstract and concrete methods
 * - Provides partial implementation
 * - Serves as a base class for other classes
 */

// Abstract base class for all Todo items
abstract class BaseTodo implements ITodo, ITodoOperations {
  public id: number;
  public title: string;
  public description: string;
  public isCompleted: boolean;
  public createdAt: Date;
  public completedAt?: Date;

  constructor(id: number, title: string, description: string) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.isCompleted = false;
    this.createdAt = new Date();
  }

  // Concrete method - has implementation
  complete(): void {
    this.isCompleted = true;
    this.completedAt = new Date();
  }

  // Concrete method
  uncomplete(): void {
    this.isCompleted = false;
    this.completedAt = undefined;
  }

  // Abstract method - no implementation, must be implemented by child classes
  abstract getPriority(): string;

  // Concrete method
  getDetails(): string {
    const status = this.isCompleted ? "✓ Completed" : "○ Pending";
    const completedDate = this.completedAt
      ? ` (finished: ${this.completedAt.toLocaleDateString()})`
      : "";
    return `[${this.id}] ${status}: ${this.title}${completedDate}`;
  }

  // Protected method - accessible only within this class and its children
  protected validateTitle(title: string): boolean {
    return title.length > 0 && title.length <= 100;
  }
}

console.log(
  "✓ Abstract class BaseTodo defined with abstract method getPriority()\n",
);

// ========================================
// 3. CONCRETE CLASSES (Inheritance)
// ========================================

console.log("3. CONCRETE CLASSES (Inheritance)");
console.log("----------------------------------");

/**
 * Concrete Class: Extends abstract class and implements all abstract methods
 * - Can be instantiated
 * - Must implement all abstract methods from parent
 */

// High Priority Todo
class HighPriorityTodo extends BaseTodo {
  private priority: string = "HIGH";

  constructor(id: number, title: string, description: string) {
    super(id, title, description);
  }

  // Implement abstract method
  getPriority(): string {
    return this.priority;
  }

  // Override parent method (Method Overriding)
  getDetails(): string {
    return `🔴 ${super.getDetails()} - Priority: ${this.getPriority()}`;
  }

  // Additional method specific to this class
  setReminder(): void {
    console.log(`  → Reminder set for HIGH priority task: ${this.title}`);
  }
}

// Medium Priority Todo
class MediumPriorityTodo extends BaseTodo {
  private priority: string = "MEDIUM";

  constructor(id: number, title: string, description: string) {
    super(id, title, description);
  }

  getPriority(): string {
    return this.priority;
  }

  getDetails(): string {
    return `🟡 ${super.getDetails()} - Priority: ${this.getPriority()}`;
  }
}

// Low Priority Todo
class LowPriorityTodo extends BaseTodo {
  private priority: string = "LOW";

  constructor(id: number, title: string, description: string) {
    super(id, title, description);
  }

  getPriority(): string {
    return this.priority;
  }

  getDetails(): string {
    return `🟢 ${super.getDetails()} - Priority: ${this.getPriority()}`;
  }
}

console.log(
  "✓ Concrete classes created: HighPriorityTodo, MediumPriorityTodo, LowPriorityTodo\n",
);

// ========================================
// 4. TODO LIST MANAGER (Composition)
// ========================================

console.log("4. TODO LIST MANAGER");
console.log("---------------------");

/**
 * TodoList Manager: Manages a collection of todos
 * - Demonstrates composition (has-a relationship)
 * - Uses generics for flexibility
 */
class TodoList<T extends BaseTodo> {
  private todos: T[] = [];
  private storage: IStorage;

  constructor(storage: IStorage) {
    this.storage = storage;
  }

  // Add a todo
  add(todo: T): void {
    this.todos.push(todo);
    console.log(`  ✓ Added: ${todo.title}`);
  }

  // Remove a todo
  remove(id: number): void {
    const index = this.todos.findIndex((t) => t.id === id);
    if (index !== -1) {
      const removed = this.todos.splice(index, 1)[0];
      console.log(`  ✗ Removed: ${removed.title}`);
    } else {
      console.log(`  ! Todo with id ${id} not found`);
    }
  }

  // Complete a todo
  complete(id: number): void {
    const todo = this.todos.find((t) => t.id === id);
    if (todo) {
      todo.complete();
      console.log(`  ✓ Completed: ${todo.title}`);
    } else {
      console.log(`  ! Todo with id ${id} not found`);
    }
  }

  // Get all todos
  getAll(): T[] {
    return this.todos;
  }

  // Get only completed todos
  getCompleted(): T[] {
    return this.todos.filter((t) => t.isCompleted);
  }

  // Get only pending todos
  getPending(): T[] {
    return this.todos.filter((t) => !t.isCompleted);
  }

  // Display all todos
  display(): void {
    console.log("\n  📋 MY TODO LIST:");
    console.log("  " + "─".repeat(60));

    if (this.todos.length === 0) {
      console.log("  No todos yet!");
    } else {
      this.todos.forEach((todo) => {
        console.log(`  ${todo.getDetails()}`);
      });
    }
    console.log("  " + "─".repeat(60));
  }

  // Save todos to storage
  save(key: string): void {
    this.storage.save(key, this.todos);
    console.log(`  💾 Saved ${this.todos.length} todos to storage`);
  }

  // Load todos from storage
  load(key: string): void {
    const data = this.storage.load(key);
    if (data && Array.isArray(data)) {
      this.todos = data;
      console.log(`  📂 Loaded ${this.todos.length} todos from storage`);
    }
  }
}

console.log("✓ TodoList manager class created\n");

// ========================================
// 5. STORAGE IMPLEMENTATION
// ========================================

console.log("5. STORAGE IMPLEMENTATION");
console.log("----------------------------");

// In-Memory Storage (implements IStorage interface)
class InMemoryStorage implements IStorage {
  private storage: Map<string, any> = new Map();

  save(key: string, data: any): void {
    this.storage.set(key, JSON.parse(JSON.stringify(data))); // Deep copy
  }

  load(key: string): any {
    return this.storage.get(key);
  }

  delete(key: string): void {
    this.storage.delete(key);
  }
}

console.log("✓ InMemoryStorage class implementing IStorage interface\n");

// ========================================
// 6. DEMONSTRATION
// ========================================

console.log("6. PRACTICAL DEMONSTRATION");
console.log("==========================\n");

// Create storage instance
const storage = new InMemoryStorage();

// Create todo list
const myTodoList = new TodoList<
  HighPriorityTodo | MediumPriorityTodo | LowPriorityTodo
>(storage);

console.log("\n--- Creating Todos ---");

// Create different types of todos using Polymorphism
const todo1 = new HighPriorityTodo(
  1,
  "Complete TypeScript Tutorial",
  "Finish all chapters",
);
const todo2 = new MediumPriorityTodo(
  2,
  "Review Pull Requests",
  "Check team's PRs",
);
const todo3 = new LowPriorityTodo(3, "Organize Desk", "Clean up workspace");
const todo4 = new HighPriorityTodo(
  4,
  "Fix Production Bug",
  "Critical issue in payment system",
);

// Add todos to the list
myTodoList.add(todo1);
myTodoList.add(todo2);
myTodoList.add(todo3);
myTodoList.add(todo4);

// Set reminder for high priority todo
todo1.setReminder();

// Display all todos
myTodoList.display();

console.log("\n--- Completing Todos ---");

// Complete some todos
myTodoList.complete(1);
myTodoList.complete(3);

// Display after completion
myTodoList.display();

console.log("\n--- Filtering Todos ---");

// Get completed todos
const completedTodos = myTodoList.getCompleted();
console.log(`  ✓ Completed (${completedTodos.length}):`);
completedTodos.forEach((todo) => console.log(`    ${todo.getDetails()}`));

// Get pending todos
const pendingTodos = myTodoList.getPending();
console.log(`  ○ Pending (${pendingTodos.length}):`);
pendingTodos.forEach((todo) => console.log(`    ${todo.getDetails()}`));

console.log("\n--- Saving and Loading ---");

// Save to storage
myTodoList.save("my-todos");

// Remove a todo
myTodoList.remove(2);

// Display after removal
myTodoList.display();

// Note: Loading from storage would require proper serialization/deserialization
// to preserve class methods. This demonstrates a real-world challenge with OOP + JSON.
// For this demo, we'll skip the load operation to avoid the error.
console.log("\n  💡 Note: Loading from storage would require proper deserialization");
console.log("  to restore class methods. This is a common challenge in OOP apps!\n");

// ========================================
// 7. KEY CONCEPTS SUMMARY
// ========================================

console.log("\n7. KEY OOP CONCEPTS DEMONSTRATED");
console.log("==================================\n");

console.log("✓ INTERFACE:");
console.log("  - ITodo: Defines structure of todo data");
console.log("  - ITodoOperations: Defines contract for operations");
console.log("  - IStorage: Defines contract for storage operations");
console.log("  - Purpose: Type safety and documentation\n");

console.log("✓ ABSTRACT CLASS:");
console.log("  - BaseTodo: Partial implementation of todo");
console.log("  - Has both abstract methods (getPriority)");
console.log("  - And concrete methods (complete, uncomplete, getDetails)");
console.log("  - Purpose: Share common code, enforce structure\n");

console.log("✓ INHERITANCE:");
console.log("  - HighPriorityTodo extends BaseTodo");
console.log("  - MediumPriorityTodo extends BaseTodo");
console.log("  - LowPriorityTodo extends BaseTodo");
console.log("  - Purpose: Code reuse and specialization\n");

console.log("✓ POLYMORPHISM:");
console.log("  - Same method (getPriority) behaves differently for each class");
console.log("  - TodoList can work with any type of todo");
console.log("  - Purpose: Flexibility and extensibility\n");

console.log("✓ ENCAPSULATION:");
console.log("  - private: Only accessible within the class");
console.log("  - protected: Accessible in class and subclasses");
console.log("  - public: Accessible everywhere");
console.log("  - Purpose: Data hiding and control\n");

console.log("✓ COMPOSITION:");
console.log("  - TodoList has-a IStorage");
console.log("  - TodoList has-a collection of Todos");
console.log("  - Purpose: Build complex objects from simpler ones\n");

// ========================================
// 8. COMPARISON: WHEN TO USE WHAT
// ========================================

console.log("\n8. WHEN TO USE WHAT?");
console.log("====================\n");

console.log("USE INTERFACE WHEN:");
console.log("  ✓ Defining data structures");
console.log("  ✓ Creating contracts for classes");
console.log("  ✓ Enforcing API consistency");
console.log(
  "  ✓ Multiple inheritance needed (a class can implement multiple interfaces)\n",
);

console.log("USE ABSTRACT CLASS WHEN:");
console.log("  ✓ Sharing code among related classes");
console.log("  ✓ Providing partial implementation");
console.log("  ✓ Defining common behavior with some flexibility");
console.log("  ✓ Single inheritance is sufficient\n");

console.log("USE CONCRETE CLASS WHEN:");
console.log("  ✓ You need to create instances");
console.log("  ✓ All methods are implemented");
console.log("  ✓ Complete implementation is ready\n");

console.log("\n=== End of Todo List OOP Demo ===\n");
