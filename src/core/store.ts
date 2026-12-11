import type { EitaaWebApp, WebAppEventType } from '@eitaa/webapp-types';
import { getEitaa } from './env.js';
import { loadEitaaScript } from './loader.js';

type Listener = () => void;

/** A minimal external store compatible with React's `useSyncExternalStore`. */
export interface EitaaStore<T> {
  /** Stable subscribe function (module-level identity). */
  subscribe(listener: Listener): () => void;
  /** Cached snapshot — same reference until the underlying data actually changes. */
  getSnapshot(): T;
  /** Constant snapshot used during SSR and hydration. */
  getServerSnapshot(): T;
}

/** Shallow equality so object snapshots keep their reference when nothing changed. */
function isSame(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;
  const ao = a as Record<string, unknown>;
  const bo = b as Record<string, unknown>;
  const keys = Object.keys(ao);
  if (keys.length !== Object.keys(bo).length) return false;
  for (const key of keys) {
    if (!Object.is(ao[key], bo[key])) return false;
  }
  return true;
}

/**
 * Creates a module-level external store bound to Eitaa SDK events.
 *
 * Design goals (per React's `useSyncExternalStore` contract):
 * - `subscribe`/`getSnapshot` identities are stable → no resubscribe on re-render.
 * - Snapshot reference changes ONLY when data actually changes → zero extra re-renders.
 * - State lives at module scope → survives unmount/remount and client-side navigation,
 *   and is shared across every component using the same store.
 * - SDK listeners are attached lazily (first subscriber) and detached when idle,
 *   while the cached snapshot is intentionally kept.
 *
 * @param events SDK events that invalidate this store's data.
 * @param read Derives an immutable snapshot from the live `EitaaWebApp`.
 * @param serverSnapshot Constant initial value for SSR/hydration.
 */
export function createEitaaStore<T>(
  events: readonly WebAppEventType[],
  read: (eitaa: EitaaWebApp) => T,
  serverSnapshot: T,
): EitaaStore<T> {
  let snapshot: T = serverSnapshot;
  const listeners = new Set<Listener>();
  let detach: (() => void) | null = null;

  const sync = (): void => {
    const eitaa = getEitaa();
    if (!eitaa) return;
    const next = read(eitaa);
    if (isSame(snapshot, next)) return; // keep reference → no re-render
    snapshot = next;
    listeners.forEach((listener) => listener());
  };

  const attach = (): void => {
    if (detach || listeners.size === 0) return;
    const eitaa = getEitaa();
    if (!eitaa) return;
    const offs = events.map((type) => {
      const handler = (): void => sync();
      eitaa.onEvent(type, handler);
      return (): void => {
        eitaa.offEvent(type, handler);
      };
    });
    detach = (): void => {
      offs.forEach((off) => off());
      detach = null;
    };
    sync(); // catch up on changes that happened while detached
  };

  return {
    subscribe(listener: Listener): () => void {
      listeners.add(listener);
      if (getEitaa()) attach();
      else void loadEitaaScript().then(attach, () => {});
      return (): void => {
        listeners.delete(listener);
        if (listeners.size === 0 && detach) detach();
        // snapshot is kept on purpose → persists across unmount & navigation
      };
    },
    getSnapshot: (): T => snapshot,
    getServerSnapshot: (): T => serverSnapshot,
  };
}
