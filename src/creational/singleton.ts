// SINGLETON — Creational
// Ensures a class has only one instance; provides a global
// access point to it.

class Database {
  private static instance: Database | null = null;
  private connection: string;

  private constructor() {
    // Expensive setup happens only once
    this.connection = "connected";
    console.log("  [Database] New connection established");
  }

  static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  query(sql: string): string {
    return `[${this.connection}] ${sql}`;
  }
}

export function runSingleton(): void {
  console.log("\n=== SINGLETON ===");
  const db1 = Database.getInstance();
  const db2 = Database.getInstance(); // no new connection

  console.log("  Same instance?", db1 === db2);           // true
  console.log(" ", db1.query("SELECT * FROM users"));
}
