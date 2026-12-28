/**
 * Window and lifecycle controls. Every function is a no-op until the SDK is loaded.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/
 */
import { snakify } from './case.js';
import type { CloseOptions } from './types.js';
import { getEitaa } from './webapp.js';

/** Hides Eitaa's loading placeholder. */
export const eitaaReady = (): void => getEitaa()?.ready();
/** Expands the app to the maximum height. */
export const eitaaExpand = (): void => getEitaa()?.expand();
/** Closes the app. */
export const eitaaClose = (options?: CloseOptions): void =>
  getEitaa()?.close(options && snakify(options));

/** Accepts `#RRGGBB`, `bg_color` or `secondary_bg_color`. */
export const eitaaSetHeaderColor = (color: string): void => getEitaa()?.setHeaderColor(color);
/** Accepts `#RRGGBB`, `bg_color` or `secondary_bg_color`. */
export const eitaaSetBackgroundColor = (color: string): void =>
  getEitaa()?.setBackgroundColor(color);
export const eitaaSetBottomBarColor = (color: string): void => getEitaa()?.setBottomBarColor(color);

/** Toggles the "are you sure you want to close?" prompt. */
export function eitaaSetClosingConfirmation(isEnabled: boolean): void {
  const webApp = getEitaa();
  if (isEnabled) webApp?.enableClosingConfirmation();
  else webApp?.disableClosingConfirmation();
}

/** Toggles swipe-to-close/minimize. The SDK disables it on load. */
export function eitaaSetVerticalSwipes(isEnabled: boolean): void {
  const webApp = getEitaa();
  if (isEnabled) webApp?.enableVerticalSwipes();
  else webApp?.disableVerticalSwipes();
}

/** Toggles screenshot/recording prevention. */
export function eitaaSetWindowSecure(isEnabled: boolean): void {
  const webApp = getEitaa();
  if (isEnabled) webApp?.enableWindowSecure();
  else webApp?.disableWindowSecure();
}

export function eitaaSetOrientationLock(isLocked: boolean): void {
  const webApp = getEitaa();
  if (isLocked) webApp?.lockOrientation();
  else webApp?.unlockOrientation();
}

/** SDK >= 1.3, otherwise a no-op. The result arrives as `fullscreenChanged` / `fullscreenFailed`. */
export function eitaaSetFullscreen(isFullscreen: boolean): void {
  const webApp = getEitaa();
  if (!webApp?.isVersionAtLeast('1.3')) return;
  if (isFullscreen) webApp.requestFullscreen();
  else webApp.exitFullscreen();
}

/** SDK >= 1.6, otherwise a no-op. */
export function eitaaToggleSpeaker(): void {
  const webApp = getEitaa();
  if (webApp?.isVersionAtLeast('1.6')) webApp.requestToggleSpeaker();
}

/** SDK >= 1.3, otherwise a no-op. */
export function eitaaAddToHomeScreen(): void {
  const webApp = getEitaa();
  if (webApp?.isVersionAtLeast('1.3')) webApp.addToHomeScreen();
}
