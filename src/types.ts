/**
 * types.ts — Data Model & Utility-Type Aliases
 * Defines the core Product model and related types used across the app.
 *
 * Utility types used:
 *   Readonly<T>          — immutable snapshots coming out of the store
 *   Partial<T>           — UpdatePayload (all fields optional)
 *   Required<T>          — enforce every field is present at write time
 *   Pick<T, K>           — projections for display / search hits
 *   Omit<T, K>           — NewProduct omits auto-generated fields
 *   Record<K, V>         — command-router map
 *   ReturnType<F>        — infer store callback return types
 *   Parameters<F>        — re-use handler signature in tests
 *   NonNullable<T>       — strip undefined from Optional<T>
 *   Extract / Exclude    — refine the ProductKey union
 */

/**
 * A product row exactly as it is stored in inventory.json.
 * All fields are present and non-optional on a persisted product.
 */
export interface Product {
  readonly id: number;
  name: string;
  price: number;
  quantity: number;
  readonly createdAt: string;
  updatedAt: string;
}

/** Root structure of inventory.json */
export interface InventoryData {
  lastId: number;
  products: Product[];
}

/**
 * ImmutableProduct — Readonly<Product>
 *
 * Returned from read-only queries. Callers cannot mutate fields;
 * TypeScript will error at compile time if they try.
 *
 *   const p: ImmutableProduct = store.findById(1);
 *   p.name = "x";  // TS2540: Cannot assign to 'name' because it is a read-only property.
 */
export type ImmutableProduct = Readonly<Product>;

/**
 * NewProduct — Omit<Product, "id" | "createdAt" | "updatedAt">
 *
 * The shape the `add` command receives after parsing arguments.
 * Auto-generated fields (id, timestamps) are excluded so callers
 * cannot accidentally supply them.
 */
export type NewProduct = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * UpdatePayload — Partial<Pick<Product, "name" | "price" | "quantity">>
 *
 * Only the three user-editable fields, all optional.
 * Passed from `cmdUpdate` into the store after flag parsing.
 *
 *   const payload: UpdatePayload = { price: 29.99 };  // valid — all optional
 */
export type UpdatePayload = Partial<
  Pick<Product, 'name' | 'price' | 'quantity'>
>;

/**
 * ProductKey — keyof Product
 *
 * All field names of Product as a string-literal union.
 * Used in the table renderer to enforce valid column keys.
 */
export type ProductKey = keyof Product;

/**
 * MutableProductKey — Exclude<ProductKey, "id" | "createdAt">
 *
 * Fields that commands are allowed to write.
 * `id` and `createdAt` are readonly; we Exclude them.
 */
export type MutableProductKey = Exclude<ProductKey, 'id' | 'createdAt'>;

/**
 * DisplayProductKey — Extract<ProductKey, "id" | "name" | "price" | "quantity" | "updatedAt">
 *
 * Fields shown in the table. We Extract only the ones we want to display,
 * keeping the column definition strongly typed.
 */
export type DisplayProductKey = Extract<
  ProductKey,
  'id' | 'name' | 'price' | 'quantity' | 'createdAt' | 'updatedAt'
>;

/**
 * ProductRow — Pick<Product, DisplayProductKey>
 *
 * A projection used by the UI layer. Guarantees the renderer
 * only receives fields it knows how to display.
 */
export type ProductRow = Pick<Product, DisplayProductKey>;

/**
 * SearchResult — ReadonlyArray<ImmutableProduct>
 *
 * What `cmdSearch` and `cmdList` return internally —
 * a frozen list that nothing can mutate.
 */
export type SearchResult = ReadonlyArray<ImmutableProduct>;

/** Written into inventory.lock for stale-detection. */
export interface LockFileData {
  readonly pid: number;
  readonly ts: number;
}

/**
 * CommandHandler — the uniform signature every command must satisfy.
 * Stored in the command router as Record<string, CommandHandler>.
 */
export type CommandHandler = (args: string[]) => void;

/**
 * CommandMap — Record<string, CommandHandler>
 *
 * The command-router object in index.ts.
 * Using Record makes it indexable by any string while keeping
 * values typed as CommandHandler.
 */
export type CommandMap = Record<string, CommandHandler>;

/**
 * ProcessResult — shape returned by child-process helpers in tests.
 */
export interface ProcessResult {
  code: number;
  stdout: string;
  stderr: string;
}

/**
 * Optional<T> — T | undefined
 *
 * Explicit alias for places where a value might be absent.
 * More expressive than writing `T | undefined` inline.
 */
export type Optional<T> = T | undefined;

/**
 * Defined<T> — NonNullable<T>
 *
 * Strips null & undefined; used after a guard to narrow Optional<T>.
 */
export type Defined<T> = NonNullable<T>;

export type ColorName =
  | 'reset'
  | 'bold'
  | 'dim'
  | 'red'
  | 'green'
  | 'yellow'
  | 'cyan'
  | 'white'
  | 'gray';

/**
 * Column is typed with `key: DisplayProductKey` — an Extract<> alias.
 * If someone adds a column using a field that isn't in DisplayProductKey,
 * TypeScript will refuse to compile it.
 */
export interface Column {
  readonly key: DisplayProductKey;
  readonly label: string;
  width: number; // mutable so we can widen Name column
}
