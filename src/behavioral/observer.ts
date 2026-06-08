// OBSERVER — Behavioral
// Defines a one-to-many dependency: when one object changes state, all dependents are notified automatically.

type Listener<T> = (data: T) => void;

class EventEmitter<T> {
  private listeners = new Set<Listener<T>>();

  subscribe(fn: Listener<T>) {
    this.listeners.add(fn);
  }
  unsubscribe(fn: Listener<T>) {
    this.listeners.delete(fn);
  }
  emit(data: T) {
    this.listeners.forEach((fn) => fn(data));
  }
  listenerCount() {
    return this.listeners.size;
  }
}

interface StockPrice {
  symbol: string;
  price: number;
}

class StockMarket {
  readonly onPriceChange = new EventEmitter<StockPrice>();
  private prices = new Map<string, number>();

  setPrice(symbol: string, price: number): void {
    this.prices.set(symbol, price);
    this.onPriceChange.emit({ symbol, price });
  }

  getPrice(symbol: string): number | undefined {
    return this.prices.get(symbol);
  }
}

export function runObserver(): void {
  console.log("\n=== OBSERVER ===");

  const market = new StockMarket();

  const logger = (s: StockPrice) =>
    console.log(`  [Logger]  ${s.symbol} = $${s.price}`);
  const alertHigh = (s: StockPrice) => {
    if (s.price > 200) console.log(`  [Alert!]  ${s.symbol} exceeded $200`);
  };

  market.onPriceChange.subscribe(logger);
  market.onPriceChange.subscribe(alertHigh);

  market.setPrice("AAPL", 189);
  market.setPrice("AAPL", 215); // triggers alert

  console.log("  -- unsubscribing alertHigh --");
  market.onPriceChange.unsubscribe(alertHigh);
  market.setPrice("AAPL", 230); // only logger fires
}
