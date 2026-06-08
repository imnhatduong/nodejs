// FACTORY METHOD — Creational
// Defines an interface for creating an object, but lets subclasses decide which class to instantiate.

interface Transport {
  deliver(): string;
}

class Truck implements Transport {
  deliver() {
    return "Delivering by land in a truck";
  }
}

class Ship implements Transport {
  deliver() {
    return "Delivering by sea on a ship";
  }
}

class Drone implements Transport {
  deliver() {
    return "Delivering by air with a drone";
  }
}

// Abstract creator — the factory method is abstract
abstract class Logistics {
  abstract createTransport(): Transport;

  // Template method: uses the factory method internally
  planDelivery(): string {
    const transport = this.createTransport();
    return `[Logistics] ${transport.deliver()}`;
  }
}

class RoadLogistics extends Logistics {
  createTransport() {
    return new Truck();
  }
}

class SeaLogistics extends Logistics {
  createTransport() {
    return new Ship();
  }
}

class AirLogistics extends Logistics {
  createTransport() {
    return new Drone();
  }
}

export function runFactoryMethod(): void {
  console.log("\n=== FACTORY METHOD ===");
  const routes: Logistics[] = [
    new RoadLogistics(),
    new SeaLogistics(),
    new AirLogistics(),
  ];
  routes.forEach((r) => console.log(" ", r.planDelivery()));
}
