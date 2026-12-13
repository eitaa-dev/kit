import type { EitaaWebApp } from '@eitaa/webapp-types';
import { getEitaaClient } from './webapp.js';

/**
 * Turns a callback-based SDK method into a promise. Resolves `fallback` outside Eitaa
 * (where the callback would never fire) and rejects if the SDK throws.
 */
export function request<T>(
  fallback: T,
  invoke: (webApp: EitaaWebApp, resolve: (value: T) => void) => void,
): Promise<T> {
  return new Promise((resolve) => {
    const webApp = getEitaaClient();
    if (webApp) invoke(webApp, resolve);
    else resolve(fallback);
  });
}
