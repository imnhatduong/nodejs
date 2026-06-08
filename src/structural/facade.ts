// FACADE — Structural
// Provides a simplified interface to a complex subsystem, hiding its internal complexity from clients.

// Complex subsystems
class CPU {
  start() {
    return "CPU: starting processor";
  }
  loadBios() {
    return "CPU: loading BIOS";
  }
}

class Memory {
  initialize() {
    return "Memory: initializing RAM";
  }
  loadOS() {
    return "Memory: loading OS into RAM";
  }
}

class Storage {
  spinUp() {
    return "Storage: spinning up disk";
  }
  mountRoot() {
    return "Storage: mounting root filesystem";
  }
}

class NetworkCard {
  initialize() {
    return "Network: initializing NIC";
  }
}

// Facade
class Computer {
  private cpu = new CPU();
  private memory = new Memory();
  private storage = new Storage();
  private network = new NetworkCard();

  start(): string[] {
    return [
      this.cpu.start(),
      this.cpu.loadBios(),
      this.memory.initialize(),
      this.storage.spinUp(),
      this.storage.mountRoot(),
      this.memory.loadOS(),
      this.network.initialize(),
      "✓ Boot complete",
    ];
  }

  shutdown(): string[] {
    return ["Saving state...", "Unmounting filesystems...", "Powering off"];
  }
}

export function runFacade(): void {
  console.log("\n=== FACADE ===");
  const pc = new Computer();
  pc.start().forEach((msg) => console.log(`  ${msg}`));
}
