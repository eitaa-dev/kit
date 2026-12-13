import type { EitaaWebApp, WebAppEventType } from '@eitaa/webapp-types';
import { useSyncExternalStore } from 'react';
import { withEitaa } from '../core/load.js';
import { getEitaa } from '../core/webapp.js';

function isShallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) =>
      Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
    )
  );
}

/**
 * Creates a hook backed by a module-level cache, so data survives unmounts and client
 * navigation and is available on the first render afterwards.
 *
 * @param events SDK events that change the value. Empty means it never changes.
 * @param read Derives a flat snapshot from the SDK.
 * @param serverValue Value used on the server, during hydration and before loading.
 */
export function createEitaaHook<T>(
  events: readonly WebAppEventType[],
  read: (webApp: EitaaWebApp) => T,
  serverValue: T,
): () => T {
  let snapshot = serverValue;
  let hasRead = false;
  let dispose: (() => void) | undefined;
  const listeners = new Set<() => void>();

  const refresh = (): boolean => {
    const webApp = getEitaa();
    if (!webApp || (hasRead && events.length === 0)) return false;
    const next = read(webApp);
    hasRead = true;
    if (isShallowEqual(snapshot, next)) return false;
    snapshot = next;
    return true;
  };

  const emit = (): void => {
    for (const listener of listeners) listener();
  };
  const update = (): void => {
    if (refresh()) emit();
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    dispose ??= withEitaa((webApp) => {
      for (const event of events) webApp.onEvent(event, update);
      // Listeners re-read even if another caller already refreshed the cache.
      refresh();
      emit();
      return () => {
        for (const event of events) webApp.offEvent(event, update);
      };
    });

    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        dispose?.();
        dispose = undefined;
      }
    };
  };

  const getSnapshot = (): T => {
    // While subscribed, events keep the cache fresh; otherwise catch up on read.
    if (!dispose || !hasRead) refresh();
    return snapshot;
  };
  const getServerSnapshot = (): T => serverValue;

  return () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
