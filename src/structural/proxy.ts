// PROXY — Structural
// Provides a substitute that controls access to the real
// object (lazy loading, caching, access control, logging).

interface ImageLoader {
  display(): string;
}

// Real subject (expensive to create)
class RealImage implements ImageLoader {
  private data: string;

  constructor(private filename: string) {
    // Simulate expensive I/O
    this.data = `<binary data of ${filename}>`;
    console.log(`  [RealImage] Loaded "${filename}" from disk`);
  }

  display(): string {
    return `Displaying: ${this.filename}`;
  }
}

// Virtual proxy — lazy loading
class ImageProxy implements ImageLoader {
  private real: RealImage | null = null;
  private displayCount = 0;

  constructor(private filename: string) {}

  display(): string {
    if (!this.real) {
      this.real = new RealImage(this.filename); // load on first use
    }
    this.displayCount++;
    return `${this.real.display()} (shown ${this.displayCount}×)`;
  }
}

// Protection proxy — access control
class ProtectedImageProxy implements ImageLoader {
  constructor(
    private real: RealImage,
    private role: string,
  ) {}

  display(): string {
    if (this.role !== "admin") {
      return "Access denied: admins only";
    }
    return this.real.display();
  }
}

export function runProxy(): void {
  console.log("\n=== PROXY (lazy loading) ===");
  const img = new ImageProxy("landscape.png");
  console.log("  Proxy created — nothing loaded yet");
  console.log(" ", img.display()); // loads now
  console.log(" ", img.display()); // cached, no reload

  console.log("\n=== PROXY (access control) ===");
  const raw = new RealImage("secret.png");
  const guest = new ProtectedImageProxy(raw, "guest");
  const admin = new ProtectedImageProxy(raw, "admin");
  console.log(" ", guest.display()); // denied
  console.log(" ", admin.display()); // allowed
}
