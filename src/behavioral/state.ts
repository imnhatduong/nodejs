// STATE — Behavioral
// Allows an object to alter its behavior when its internal
// state changes — the object appears to change its class.

interface OrderState {
  name: string;
  next(ctx: Order): void;
  cancel(ctx: Order): void;
}

class Order {
  private state: OrderState = new PendingState();

  setState(s: OrderState): void {
    console.log(`  [Order] ${this.state.name} → ${s.name}`);
    this.state = s;
  }

  confirm(): void {
    this.state.next(this);
  }
  cancel(): void {
    this.state.cancel(this);
  }
  status(): string {
    return this.state.name;
  }
}

class PendingState implements OrderState {
  name = "Pending";
  next(ctx: Order) {
    ctx.setState(new ProcessingState());
  }
  cancel(ctx: Order) {
    ctx.setState(new CancelledState());
  }
}

class ProcessingState implements OrderState {
  name = "Processing";
  next(ctx: Order) {
    ctx.setState(new ShippedState());
  }
  cancel(ctx: Order) {
    ctx.setState(new CancelledState());
  }
}

class ShippedState implements OrderState {
  name = "Shipped";
  next(ctx: Order) {
    ctx.setState(new DeliveredState());
  }
  cancel(ctx: Order) {
    console.log("  [Order] Cannot cancel — already shipped");
  }
}

class DeliveredState implements OrderState {
  name = "Delivered";
  next(ctx: Order) {
    console.log("  [Order] Already delivered");
  }
  cancel(ctx: Order) {
    console.log("  [Order] Cannot cancel — already delivered");
  }
}

class CancelledState implements OrderState {
  name = "Cancelled";
  next(ctx: Order) {
    console.log("  [Order] Order is cancelled");
  }
  cancel(ctx: Order) {
    console.log("  [Order] Already cancelled");
  }
}

export function runState(): void {
  console.log("\n=== STATE ===");
  const order = new Order();
  console.log("  Status:", order.status());
  order.confirm(); // Pending → Processing
  order.confirm(); // Processing → Shipped
  order.cancel(); // Can't cancel — shipped
  order.confirm(); // Shipped → Delivered
  console.log("  Status:", order.status());
}
