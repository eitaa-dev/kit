import type { WebAppEventMap, WebAppEventType } from '@eitaa/webapp-types';
import { getEitaa } from './env.js';

/**
 * Fully-typed imperative event subscription (via the official `WebAppEventMap`).
 * @returns An unsubscribe function. No-op (returns a no-op) when the SDK is unavailable.
 */
export function onEitaaEvent<K extends WebAppEventType>(
  type: K,
  handler: WebAppEventMap[K],
): () => void {
  const eitaa = getEitaa();
  if (!eitaa) return () => {};
  eitaa.onEvent(type, handler);
  return () => {
    eitaa.offEvent(type, handler);
  };
}
