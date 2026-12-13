import type { EitaaWebApp } from '@eitaa/webapp-types';
import { getEitaaClient } from './webapp.js';

export interface RequestOptions {
  /**
   * Reject if the native callback never fires (stuck bridge).
   * `0` waits indefinitely — native UI legitimately waits for the user. @default 0
   */
  timeoutMs?: number;
}

/**
 * Turns a callback-based SDK method into a promise.
 * Resolves `fallback` outside Eitaa, rejects if the SDK throws, ignores duplicate
 * callbacks, and optionally rejects after `timeoutMs` instead of hanging forever.
 */
export function request<T>(
  fallback: T,
  invoke: (webApp: EitaaWebApp, resolve: (value: T) => void) => void,
  { timeoutMs = 0 }: RequestOptions = {},
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const webApp = getEitaaClient();
    if (!webApp) {
      resolve(fallback);
      return;
    }

    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (): void => {
      settled = true;
      clearTimeout(timer);
    };

    if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
      timer = setTimeout(() => {
        if (settled) return;
        finish();
        reject(new Error(`[eitaa] The native request timed out after ${timeoutMs} ms.`));
      }, timeoutMs);
    }

    try {
      invoke(webApp, (value) => {
        if (settled) return;
        finish();
        resolve(value);
      });
    } catch (error) {
      if (settled) return;
      finish();
      reject(error instanceof Error ? error : new Error(String(error)));
    }
  });
}