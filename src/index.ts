import { runSingleton } from "./creational/singleton";
import { runPrototype } from "./creational/prototype";
import { runBuilder } from "./creational/builder";
import { runAbstractFactory } from "./creational/abstract-factory";
import { runFactoryMethod } from "./creational/factory-method";
import { runAdapter } from "./structural/adapter";
import { runDecorator } from "./structural/decorator";
import { runFacade } from "./structural/facade";
import { runProxy } from "./structural/proxy";
import { runChain } from "./behavioral/chain";
import { runObserver } from "./behavioral/observer";
import { runStrategy } from "./behavioral/strategy";
import { runState } from "./behavioral/state";
import { runMediator } from "./behavioral/mediator";

const patterns: Record<string, () => void> = {
  singleton: runSingleton,
  prototype: runPrototype,
  builder: runBuilder,
  "abstract-factory": runAbstractFactory,
  "factory-method": runFactoryMethod,
  adapter: runAdapter,
  decorator: runDecorator,
  facade: runFacade,
  proxy: runProxy,
  chain: runChain,
  observer: runObserver,
  strategy: runStrategy,
  state: runState,
  mediator: runMediator,
};

const arg = process.argv[2]?.toLowerCase();

if (arg) {
  const run = patterns[arg];
  if (run) {
    run();
  } else {
    console.error(`Unknown pattern: "${arg}"`);
    console.error("Available:", Object.keys(patterns).join(", "));
    process.exit(1);
  }
} else {
  // Run all
  Object.values(patterns).forEach((run) => run());

  console.log("\n✓ All patterns executed successfully");
}
