# TypeScript Design Patterns

14 design patterns implemented in TypeScript — one file per pattern.

## Setup

```bash
npm install
```

## Run

```bash
# Run all 14 patterns
npm run dev

# Run a single pattern
npm run dev -- singleton
npm run dev -- builder
npm run dev -- observer
```

## Available patterns

### Creational
| Pattern | File |
|---|---|
| Singleton | `src/creational/singleton.ts` |
| Prototype | `src/creational/prototype.ts` |
| Builder | `src/creational/builder.ts` |
| Abstract Factory | `src/creational/abstract-factory.ts` |
| Factory Method | `src/creational/factory-method.ts` |

### Structural
| Pattern | File |
|---|---|
| Adapter | `src/structural/adapter.ts` |
| Decorator | `src/structural/decorator.ts` |
| Facade | `src/structural/facade.ts` |
| Proxy | `src/structural/proxy.ts` |

### Behavioral
| Pattern | File |
|---|---|
| Chain of Responsibility | `src/behavioral/chain.ts` |
| Observer | `src/behavioral/observer.ts` |
| Strategy | `src/behavioral/strategy.ts` |
| State | `src/behavioral/state.ts` |
| Mediator | `src/behavioral/mediator.ts` |

## Build

```bash
npm run build   # compiles to dist/
```
