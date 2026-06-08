// BUILDER — Creational
// Constructs complex objects step by step; separates
// construction logic from the final representation.

class Pizza {
  constructor(
    public size: string,
    public crust: string,
    public toppings: string[],
  ) {}

  toString(): string {
    return `Pizza(${this.size}, ${this.crust} crust, toppings: [${this.toppings.join(", ")}])`;
  }
}

class PizzaBuilder {
  private size = "medium";
  private crust = "thin";
  private toppings: string[] = [];

  setSize(s: string): this {
    this.size = s;
    return this;
  }
  setCrust(c: string): this {
    this.crust = c;
    return this;
  }
  addTopping(t: string): this {
    this.toppings.push(t);
    return this;
  }

  build(): Pizza {
    return new Pizza(this.size, this.crust, [...this.toppings]);
  }
}

// Director encapsulates common build recipes
class PizzaDirector {
  static buildMargherita(builder: PizzaBuilder): Pizza {
    return builder
      .setSize("medium")
      .setCrust("thin")
      .addTopping("mozzarella")
      .addTopping("basil")
      .build();
  }
}

export function runBuilder(): void {
  console.log("\n=== BUILDER ===");

  const custom = new PizzaBuilder()
    .setSize("large")
    .setCrust("thick")
    .addTopping("pepperoni")
    .addTopping("olives")
    .build();

  const margherita = PizzaDirector.buildMargherita(new PizzaBuilder());

  console.log("  Custom:     ", custom.toString());
  console.log("  Margherita: ", margherita.toString());
}
