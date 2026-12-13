import type { EitaaWebApp } from '@eitaa/webapp-types';

/** SSR-safe SDK accessor. `undefined` on the server or before the SDK has executed. */
export function getEitaa(): EitaaWebApp | undefined {
  return typeof window === 'undefined' ? undefined : window.Eitaa?.WebApp;
}

/**
 * The SDK, only when running inside a real Eitaa client. A regular browser reports
 * `platform: 'unknown'` and never answers native requests.
 */
export function getEitaaClient(): EitaaWebApp | undefined {
  const webApp = getEitaa();
  return webApp && webApp.platform !== 'unknown' ? webApp : undefined;
}

/** Whether the app runs inside a real Eitaa client. */
export function isEitaaAvailable(): boolean {
  return getEitaaClient() !== undefined;
}

/** Whether the client's SDK version is at least `version`. `false` without the SDK. */
export function isEitaaVersionAtLeast(version: string): boolean {
  return getEitaa()?.isVersionAtLeast(version) ?? false;
}
