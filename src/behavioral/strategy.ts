// STRATEGY — Behavioral
// Defines a family of algorithms, encapsulates each one, and
// makes them interchangeable at runtime.

interface PaymentStrategy {
  name: string;
  pay(amount: number): string;
}

class CreditCardStrategy implements PaymentStrategy {
  name = "Credit Card";
  constructor(private cardNumber: string) {}
  pay(amount: number): string {
    return `Charged $${amount} to card ending ${this.cardNumber.slice(-4)}`;
  }
}

class PayPalStrategy implements PaymentStrategy {
  name = "PayPal";
  constructor(private email: string) {}
  pay(amount: number): string {
    return `Sent $${amount} via PayPal to ${this.email}`;
  }
}

class CryptoStrategy implements PaymentStrategy {
  name = "Crypto";
  constructor(private wallet: string) {}
  pay(amount: number): string {
    return `Transferred $${amount} worth of BTC to ${this.wallet.slice(0, 8)}...`;
  }
}

class ShoppingCart {
  private items: { name: string; price: number }[] = [];
  private strategy: PaymentStrategy | null = null;

  addItem(name: string, price: number): this {
    this.items.push({ name, price });
    return this;
  }

  setPaymentStrategy(s: PaymentStrategy): this {
    this.strategy = s;
    return this;
  }

  checkout(): string {
    if (!this.strategy) throw new Error("No payment strategy set");
    const total = this.items.reduce((sum, i) => sum + i.price, 0);
    return `[${this.strategy.name}] ${this.strategy.pay(total)}`;
  }
}

export function runStrategy(): void {
  console.log("\n=== STRATEGY ===");

  const cart = new ShoppingCart().addItem("Book", 29).addItem("Course", 49);

  const strategies: PaymentStrategy[] = [
    new CreditCardStrategy("4111111111111234"),
    new PayPalStrategy("user@example.com"),
    new CryptoStrategy("bc1qxy2kgdygjrsqtzq2n0"),
  ];

  strategies.forEach((s) => {
    cart.setPaymentStrategy(s);
    console.log(" ", cart.checkout());
  });
}
