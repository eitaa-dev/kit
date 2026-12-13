/**
 * Native popups. Outside Eitaa every promise resolves immediately with a safe value.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/popups
 */
import { request } from './request.js';
import type { PopupParams, ScanQrPopupParams } from './types.js';
import { getEitaa } from './webapp.js';

/** Resolves when the alert is closed. */
export const eitaaShowAlert = (message: string): Promise<void> =>
  request<void>(undefined, (webApp, resolve) => webApp.showAlert(message, () => resolve()));

/** Resolves `true` when the user confirms. */
export const eitaaShowConfirm = (message: string): Promise<boolean> =>
  request(false, (webApp, resolve) => webApp.showConfirm(message, resolve));

/** Resolves with the pressed button id, or `undefined` when dismissed. */
export const eitaaShowPopup = (params: PopupParams): Promise<string | undefined> =>
  request<string | undefined>(undefined, (webApp, resolve) =>
    webApp.showPopup(params, (buttonId) => resolve(buttonId ?? undefined)),
  );

/**
 * Opens the QR scanner. Return `true` from `onScan` to close it.
 * Kept callback-based because one session can deliver many scans.
 */
export function eitaaShowScanQrPopup(
  params: ScanQrPopupParams,
  onScan: (data: string | null) => boolean | void,
): void {
  getEitaa()?.showScanQrPopup(params, onScan);
}

export const eitaaCloseScanQrPopup = (): void => getEitaa()?.closeScanQrPopup();
