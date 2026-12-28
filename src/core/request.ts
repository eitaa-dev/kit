import type { EitaaWebApp } from '@eitaa/webapp-types';
import { loadEitaa } from './load.js';
import { getEitaa } from './webapp.js';

export interface RequestOptions {
  /**
   * Reject if the native callback never fires (stuck bridge).
   * `0` waits indefinitely, because native UI waits for the user. @default 0
   */
  timeoutMs?: number;
}

/**
 * Turns a callback-based SDK method into a promise.
 *
 * Runs synchronously when the SDK is loaded (keeping the user gesture), otherwise waits
 * for it, so an early call is never answered with a false "unsupported". Resolves
 * `fallback` outside Eitaa, below `minVersion`, or if the script fails; rejects if the
 * SDK throws.
 */
export function request<T>(
  fallback: T,
  invoke: (webApp: EitaaWebApp, resolve: (value: T) => void) => void,
  { timeoutMs = 0 }: RequestOptions = {},
  minVersion?: string,
): Promise<T> {
  const run = (webApp: EitaaWebApp): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      if (webApp.platform === 'unknown' || (minVersion && !webApp.isVersionAtLeast(minVersion))) {
        resolve(fallback);
        return;
      }
      const timer =
        timeoutMs > 0 && timeoutMs < Infinity
          ? setTimeout(
              () => reject(new Error(`[eitaa] Native request timed out after ${timeoutMs} ms.`)),
              timeoutMs,
            )
          : undefined;
      // A promise settles once, so duplicate native callbacks are ignored for free.
      try {
        invoke(webApp, (value) => {
          clearTimeout(timer);
          resolve(value);
        });
      } catch (error) {
        clearTimeout(timer);
        reject(error);
      }
    });

  const webApp = getEitaa();
  if (webApp) return run(webApp);
  if (typeof document === 'undefined') return Promise.resolve(fallback);
  return loadEitaa().then(run, () => fallback);
}
