// CHAIN OF RESPONSIBILITY — Behavioral
// Passes requests along a chain of handlers; each handler decides to process it or pass it to the next.

interface Request {
  type: "auth" | "validate" | "log" | "unknown";
  payload: string;
}

abstract class Handler {
  private next: Handler | null = null;

  setNext(handler: Handler): Handler {
    this.next = handler;
    return handler; // enables chaining: a.setNext(b).setNext(c)
  }

  handle(req: Request): string {
    return this.next?.handle(req) ?? `[Unhandled] ${req.type}: ${req.payload}`;
  }
}

class AuthHandler extends Handler {
  handle(req: Request): string {
    if (req.type === "auth") {
      return `[Auth] Verified token: "${req.payload}"`;
    }
    return super.handle(req);
  }
}

class ValidationHandler extends Handler {
  handle(req: Request): string {
    if (req.type === "validate") {
      const valid = req.payload.length > 0;
      return `[Validation] Payload "${req.payload}" is ${valid ? "valid" : "invalid"}`;
    }
    return super.handle(req);
  }
}

class LogHandler extends Handler {
  handle(req: Request): string {
    if (req.type === "log") {
      return `[Log] Recorded: "${req.payload}"`;
    }
    return super.handle(req);
  }
}

export function runChain(): void {
  console.log("\n=== CHAIN OF RESPONSIBILITY ===");

  // Build the chain
  const auth = new AuthHandler();
  auth.setNext(new ValidationHandler()).setNext(new LogHandler());

  const requests: Request[] = [
    { type: "auth", payload: "Bearer xyz123" },
    { type: "validate", payload: "user@example.com" },
    { type: "log", payload: "Page visited" },
    { type: "unknown", payload: "???" },
  ];

  requests.forEach((r) => console.log(" ", auth.handle(r)));
}
