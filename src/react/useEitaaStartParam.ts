'use client';

import { useSyncExternalStore } from 'react';
import { getEitaaStartParam } from '../core/links.js';
import { withEitaa } from '../core/load.js';

let snapshot: string | undefined;

const subscribe = (notify: () => void): (() => void) =>
  withEitaa(() => {
    snapshot = getEitaaStartParam() ?? snapshot;
    notify();
  });
function getSnapshot(): string | undefined {
  snapshot ??= getEitaaStartParam();
  return snapshot;
}
const getServerSnapshot = (): undefined => undefined;

/**
 * Launch parameter of the deep link that opened the app.
 * Also sees `?tgWebAppStartParam=` before (or without) the SDK, and upgrades to the SDK's
 * `start_param` once loaded.
 */
export function useEitaaStartParam(): string | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
