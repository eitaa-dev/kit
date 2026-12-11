import { getEitaa } from './env.js';

/**
 * Builds an Eitaa share link (pure, SSR-safe).
 * - text-only: pass the text as `url` (it becomes the message text).
 * - url + text: both appear in the message preview.
 * @see https://developer.eitaa.com/docs/Develop/ShareText/
 */
export function buildEitaaShareUrl(url: string, text?: string): string {
  const base = `https://eitaa.com/share/url?url=${encodeURIComponent(url)}`;
  return text !== undefined ? `${base}&text=${encodeURIComponent(text)}` : base;
}

/** Share plain text inside Eitaa (opens the share dialog). Call from a user gesture. */
export function eitaaShareText(text: string): void {
  getEitaa()?.openEitaaLink(buildEitaaShareUrl(text));
}

/** Share a URL (optionally with accompanying text) inside Eitaa. Call from a user gesture. */
export function eitaaShareUrl(url: string, text?: string): void {
  getEitaa()?.openEitaaLink(buildEitaaShareUrl(url, text));
}

/** Options for {@link buildEitaaAppLink}. */
export interface EitaaAppLinkOptions {
  /** App username (without `@`). */
  username: string;
  /** Mini-app short name. Omit for a plain App link. */
  shortName?: string;
  /** Data delivered to the mini-app via `start_param` (mini-apps only). */
  startParam?: string;
  /** Floating ("glass") button label → `btn` query param. */
  buttonText?: string;
}

/**
 * Builds an App / Mini-App deep link, supporting the floating button (`btn`)
 * and data delivery (`startapp`). Pure, SSR-safe.
 * @see https://developer.eitaa.com/docs/Develop/FloatingButton/
 * @see https://developer.eitaa.com/docs/Develop/SendData/
 * @example buildEitaaAppLink({ username: 'store_app', shortName: 'app', startParam: 'p_123', buttonText: 'باز کردن' })
 */
export function buildEitaaAppLink({
  username,
  shortName,
  startParam,
  buttonText,
}: EitaaAppLinkOptions): string {
  const base = `https://eitaa.com/${username}${shortName ? `/${shortName}` : ''}`;
  const parts: string[] = [];
  if (startParam !== undefined) parts.push(`startapp=${encodeURIComponent(startParam)}`);
  if (buttonText !== undefined) parts.push(`btn=${encodeURIComponent(buttonText)}`);
  return parts.length > 0 ? `${base}?${parts.join('&')}` : base;
}

/**
 * Reads the launch data (`start_param`), falling back to the `tgWebAppStartParam`
 * URL query param. SSR-safe (returns `undefined` on the server).
 * @see https://developer.eitaa.com/docs/Develop/SendData/
 */
export function getEitaaStartParam(): string | undefined {
  const fromInit = getEitaa()?.initDataUnsafe.start_param;
  if (fromInit !== undefined) return fromInit;
  if (typeof window === 'undefined') return undefined;
  return new URLSearchParams(window.location.search).get('tgWebAppStartParam') ?? undefined;
}
