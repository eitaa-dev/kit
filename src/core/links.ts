/**
 * Link opening, downloads and deep-link builders.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/open-link-and-download
 */
import { snakify } from './case.js';
import { request } from './request.js';
import type { DownloadFileParams, OpenEitaaLinkOptions, OpenLinkOptions } from './types.js';
import { getEitaa } from './webapp.js';

/**
 * Opens an external link. Call from a user gesture; payment gateways must use this.
 * @example eitaaOpenLink(url, { tryBrowser: true });
 */
export const eitaaOpenLink = (url: string, options?: OpenLinkOptions): void =>
  getEitaa()?.openLink(url, options && snakify(options));

/** Opens an `eitaa.com` link inside Eitaa. */
export const eitaaOpenEitaaLink = (url: string, options?: OpenEitaaLinkOptions): void =>
  getEitaa()?.openEitaaLink(url, options && snakify(options));

/** SDK >= 1.4. Resolves `true` when the download starts, `false` if unsupported. */
export const eitaaDownloadFile = (params: DownloadFileParams): Promise<boolean> =>
  request(
    false,
    (webApp, resolve) => webApp.downloadFile(snakify(params), resolve),
    undefined,
    '1.4',
  );

/**
 * Builds a share link. Pure and SSR-safe.
 * @see https://developer.eitaa.com/docs/Develop/ShareText/
 */
export function buildEitaaShareUrl(url: string, text?: string): string {
  const base = `https://eitaa.com/share/url?url=${encodeURIComponent(url)}`;
  return text === undefined ? base : `${base}&text=${encodeURIComponent(text)}`;
}

/** Opens the share dialog. Pass plain text as `url` to share text only. */
export const eitaaShare = (url: string, text?: string): void =>
  eitaaOpenEitaaLink(buildEitaaShareUrl(url, text));

export interface EitaaAppLinkOptions {
  /** App username without `@`. */
  username: string;
  /** Mini-app short name. */
  shortName?: string;
  /** Delivered to the mini-app as `startParam`. */
  startParam?: string;
  /** Floating button label. */
  buttonText?: string;
}

/**
 * Builds an app or mini-app deep link. Pure and SSR-safe.
 * @see https://developer.eitaa.com/docs/Develop/FloatingButton/
 * @see https://developer.eitaa.com/docs/Develop/SendData/
 */
export function buildEitaaAppLink({
  username,
  shortName,
  startParam,
  buttonText,
}: EitaaAppLinkOptions): string {
  const path = [username, shortName].filter(Boolean).map((part) => encodeURIComponent(part ?? ''));
  const query = [
    startParam === undefined ? '' : `startapp=${encodeURIComponent(startParam)}`,
    buttonText === undefined ? '' : `btn=${encodeURIComponent(buttonText)}`,
  ]
    .filter(Boolean)
    .join('&');
  return `https://eitaa.com/${path.join('/')}${query && `?${query}`}`;
}

/** Launch parameter from init data, falling back to `?tgWebAppStartParam=`. */
export function getEitaaStartParam(): string | undefined {
  const value = getEitaa()?.initDataUnsafe.start_param;
  if (value !== undefined || typeof window === 'undefined') return value;
  return new URLSearchParams(window.location.search).get('tgWebAppStartParam') ?? undefined;
}
