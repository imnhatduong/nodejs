// DECORATOR — Structural
// Attaches new behaviors to objects by wrapping them in decorator objects that share the same interface.

interface Coffee {
  cost(): number;
  description(): string;
}

class SimpleCoffee implements Coffee {
  cost() {
    return 1.0;
  }
  description() {
    return "Coffee";
  }
}

// Base decorator
abstract class CoffeeDecorator implements Coffee {
  constructor(protected base: Coffee) {}
  cost() {
    return this.base.cost();
  }
  description() {
    return this.base.description();
  }
}

// Concrete decorators
class MilkDecorator extends CoffeeDecorator {
  cost() {
    return super.cost() + 0.5;
  }
  description() {
    return super.description() + ", Milk";
  }
}

class VanillaDecorator extends CoffeeDecorator {
  cost() {
    return super.cost() + 0.75;
  }
  description() {
    return super.description() + ", Vanilla";
  }
}

class WhipDecorator extends CoffeeDecorator {
  cost() {
    return super.cost() + 0.6;
  }
  description() {
    return super.description() + ", Whip";
  }
}

export function runDecorator(): void {
  console.log("\n=== DECORATOR ===");

  let coffee: Coffee = new SimpleCoffee();
  console.log(
    `  ${coffee.description().padEnd(30)} $${coffee.cost().toFixed(2)}`,
  );

  coffee = new MilkDecorator(coffee);
  console.log(
    `  ${coffee.description().padEnd(30)} $${coffee.cost().toFixed(2)}`,
  );

  coffee = new VanillaDecorator(coffee);
  console.log(
    `  ${coffee.description().padEnd(30)} $${coffee.cost().toFixed(2)}`,
  );

  coffee = new WhipDecorator(coffee);
  console.log(
    `  ${coffee.description().padEnd(30)} $${coffee.cost().toFixed(2)}`,
  );
}
