import type {
  HapticImpactStyle,
  HapticNotificationType,
  OpenLinkOptions,
  PopupParams,
} from '@eitaa/webapp-types';
import { getEitaa } from './env.js';

/** Tell Eitaa the app is ready to be shown (hides the native loader). Safe no-op outside Eitaa. */
export function eitaaReady(): void {
  getEitaa()?.ready();
}

/** Expand the app to the maximum available height. */
export function eitaaExpand(): void {
  getEitaa()?.expand();
}

/** Close the WebApp. */
export function eitaaClose(): void {
  getEitaa()?.close();
}

/**
 * Open a link in an external browser.
 * @remarks Must be called in response to a user gesture. Payment gateways MUST use this.
 */
export function eitaaOpenLink(url: string, options?: OpenLinkOptions): void {
  getEitaa()?.openLink(url, options);
}

/** Open an Eitaa link inside the Eitaa app. */
export function eitaaOpenEitaaLink(url: string): void {
  getEitaa()?.openEitaaLink(url);
}

/** Play an impact haptic. @param style defaults to `'medium'`. */
export function eitaaHapticImpact(style: HapticImpactStyle = 'medium'): void {
  getEitaa()?.HapticFeedback.impactOccurred(style);
}

/** Play a notification haptic (`'error' | 'success' | 'warning'`). */
export function eitaaHapticNotification(type: HapticNotificationType): void {
  getEitaa()?.HapticFeedback.notificationOccurred(type);
}

/** Play a selection-change haptic (only while a selection actively changes). */
export function eitaaHapticSelection(): void {
  getEitaa()?.HapticFeedback.selectionChanged();
}

/** Promise-based native alert. Resolves when closed (resolved immediately outside Eitaa). */
export function eitaaShowAlert(message: string): Promise<void> {
  return new Promise((resolve) => {
    const eitaa = getEitaa();
    if (eitaa) eitaa.showAlert(message, resolve);
    else resolve();
  });
}

/** Promise-based native confirm. Resolves `false` outside Eitaa. */
export function eitaaShowConfirm(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    const eitaa = getEitaa();
    if (eitaa) eitaa.showConfirm(message, resolve);
    else resolve(false);
  });
}

/**
 * Promise-based native popup. Resolves with the pressed button id, or `undefined`
 * when dismissed / outside Eitaa.
 * @remarks The SDK callback may pass `null` (no button pressed); it is normalized
 * to `undefined` here, so this works with both `(buttonId?: string)` and
 * `(buttonId: string | null)` callback typings.
 */
export function eitaaShowPopup(params: PopupParams): Promise<string | undefined> {
  return new Promise((resolve) => {
    const eitaa = getEitaa();
    if (eitaa) eitaa.showPopup(params, (buttonId) => resolve(buttonId ?? undefined));
    else resolve(undefined);
  });
}

/** Request permission to send messages to the user. Resolves `false` outside Eitaa. */
export function eitaaRequestWriteAccess(): Promise<boolean> {
  return new Promise((resolve) => {
    const eitaa = getEitaa();
    if (eitaa) eitaa.requestWriteAccess(resolve);
    else resolve(false);
  });
}
