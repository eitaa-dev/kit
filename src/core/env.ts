import type { EitaaWebApp } from '@eitaa/webapp-types';

/**
 * SSR-safe accessor for the Eitaa WebApp singleton.
 * @returns The `EitaaWebApp` instance, or `undefined` on the server / before the SDK loads.
 */
export function getEitaa(): EitaaWebApp | undefined {
  return typeof window === 'undefined' ? undefined : window.Eitaa?.WebApp;
}

/**
 * Whether the app is running inside a real Eitaa client.
 * @remarks The SDK reports `platform === 'unknown'` in regular browsers, so this
 * returns `true` only when the SDK is loaded AND the platform is a genuine Eitaa client.
 */
export function isEitaaAvailable(): boolean {
  const eitaa = getEitaa();
  return eitaa !== undefined && eitaa.platform !== 'unknown';
}
