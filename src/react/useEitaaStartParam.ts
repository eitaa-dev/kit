'use client';

import { useSyncExternalStore } from 'react';
import { getEitaaStartParam } from '../core/links.js';
import { withEitaa } from '../core/load.js';

let snapshot: string | undefined;
let urlChecked = false;
let dispose: (() => void) | undefined;
const listeners = new Set<() => void>();

function refresh(): boolean {
  const next = getEitaaStartParam();
  urlChecked = true;
  if (next === undefined || next === snapshot) return false;
  snapshot = next;
  return true;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  dispose ??= withEitaa(() => {
    if (refresh()) for (const notify of listeners) notify();
  });
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      dispose?.();
      dispose = undefined;
    }
  };
}

function getSnapshot(): string | undefined {
  // The URL fallback is checked once (not on every read); when the SDK loads,
  // `subscribe` re-reads and upgrades to the SDK value if it differs.
  if (!urlChecked) refresh();
  return snapshot;
}

const getServerSnapshot = (): undefined => undefined;

/**
 * Launch parameter of the deep link that opened the app.
 * Also sees `?tgWebAppStartParam=` on the plain web (without the SDK), and upgrades
 * to the SDK's `start_param` once the SDK has loaded.
 */
export function useEitaaStartParam(): string | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}