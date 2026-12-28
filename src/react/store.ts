import type { EitaaWebApp, WebAppEventType } from '@eitaa/webapp-types';
import { useSyncExternalStore } from 'react';
import { onEitaaEvent } from '../core/events.js';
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
 * The one store factory behind every data hook. Snapshots are cached at module level, so
 * they survive unmounts and navigation; events come from the shared hub.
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
  let subscribers = 0;

  const sync = (): void => {
    const webApp = getEitaa();
    if (!webApp || (hasRead && !events.length)) return;
    hasRead = true;
    const next = read(webApp);
    if (!isShallowEqual(snapshot, next)) snapshot = next;
  };

  const subscribe = (notify: () => void): (() => void) => {
    subscribers += 1;
    const update = (): void => {
      sync();
      notify();
    };
    const disposers = [withEitaa(update), ...events.map((event) => onEitaaEvent(event, update))];
    return () => {
      subscribers -= 1;
      for (const dispose of disposers) dispose();
    };
  };

  // While subscribed, events keep the cache fresh; otherwise catch up on read.
  const getSnapshot = (): T => {
    if (!subscribers || !hasRead) sync();
    return snapshot;
  };
  const getServerSnapshot = (): T => serverValue;

  return () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
