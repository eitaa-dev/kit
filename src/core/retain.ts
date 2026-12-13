const counts = new WeakMap<object, number>();

/**
 * Reference-counts a shared SDK resource so that one consumer leaving does not switch it
 * off for the others. The returned disposer is idempotent: calling it more than once is
 * a no-op, so a double release can never drive the count negative.
 */
export function retain(resource: object, start: () => void, stop: () => void): () => void {
  const count = counts.get(resource) ?? 0;
  counts.set(resource, count + 1);
  if (count === 0) start();

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const next = (counts.get(resource) ?? 1) - 1;
    counts.set(resource, next);
    if (next === 0) stop();
  };
}