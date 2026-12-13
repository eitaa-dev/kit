/** `try_browser` -> `tryBrowser` */
export type CamelCase<S extends string> = S extends `${infer Head}_${infer Tail}`
  ? `${Head}${Capitalize<CamelCase<Tail>>}`
  : S;

/** Shallow camelCase view of an SDK shape. Distributes over unions, keeps modifiers. */
export type CamelKeys<T> = T extends object
  ? { [K in keyof T as K extends string ? CamelCase<K> : K]: T[K] }
  : T;

function mapKeys(source: object, rename: (key: string) => string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) result[rename(key)] = value;
  }
  return result;
}

const camel = (key: string): string => key.replace(/_(\w)/g, (_, c: string) => c.toUpperCase());
const snake = (key: string): string => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/** Converts SDK data to the public camelCase shape (shallow, drops `undefined`). */
export function camelize<T extends object>(source: T): CamelKeys<T> {
  return mapKeys(source, camel) as CamelKeys<T>;
}

/** Converts public camelCase options to the SDK's snake_case shape (shallow). */
export function snakify<T extends object>(source: object): T {
  return mapKeys(source, snake) as T;
}
