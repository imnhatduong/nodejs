// PROTOTYPE — Creational
// Creates new objects by cloning an existing prototype instead of constructing from scratch.

interface Cloneable {
  clone(): this;
}

class Shape implements Cloneable {
  constructor(
    public color: string,
    public x: number,
    public y: number,
  ) {}

  clone(): this {
    return Object.assign(Object.create(Object.getPrototypeOf(this)), this);
  }

  toString(): string {
    return `${this.constructor.name}(color=${this.color}, x=${this.x}, y=${this.y})`;
  }
}

class Circle extends Shape {
  constructor(
    color: string,
    x: number,
    y: number,
    public radius: number,
  ) {
    super(color, x, y);
  }

  toString(): string {
    return `Circle(color=${this.color}, x=${this.x}, y=${this.y}, r=${this.radius})`;
  }
}

export function runPrototype(): void {
  console.log("\n=== PROTOTYPE ===");
  const original = new Circle("red", 0, 0, 10);
  const copy = original.clone();
  copy.color = "blue";
  copy.x = 20;

  console.log("  Original:", original.toString()); // red, x=0
  console.log("  Clone:   ", copy.toString()); // blue, x=20, r=10
  console.log("  Same instance?", original === copy); // false
}
