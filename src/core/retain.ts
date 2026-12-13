const counts = new WeakMap<object, number>();

/**
 * Reference-counts a shared SDK resource so that one consumer leaving does not switch it
 * off for the others.
 */
export function retain(resource: object, start: () => void, stop: () => void): () => void {
  const count = counts.get(resource) ?? 0;
  counts.set(resource, count + 1);
  if (count === 0) start();

  return () => {
    const next = (counts.get(resource) ?? 1) - 1;
    counts.set(resource, next);
    if (next === 0) stop();
  };
}
