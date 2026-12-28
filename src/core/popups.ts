/**
 * Native popups. Outside Eitaa every promise resolves immediately with a safe value,
 * and the QR scanner calls are safe no-ops (the raw SDK throws there).
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/popups
 */
import { request, type RequestOptions } from './request.js';
import type { PopupParams, ScanQrPopupParams } from './types.js';
import { getEitaaClient } from './webapp.js';

/** Resolves when the alert is closed. */
export const eitaaShowAlert = (message: string, options?: RequestOptions): Promise<void> =>
  request<void>(
    undefined,
    (webApp, resolve) => webApp.showAlert(message, () => resolve()),
    options,
  );

/** Resolves `true` when the user confirms. */
export const eitaaShowConfirm = (message: string, options?: RequestOptions): Promise<boolean> =>
  request(false, (webApp, resolve) => webApp.showConfirm(message, resolve), options);

/** Resolves with the pressed button id, or `undefined` when dismissed. */
export const eitaaShowPopup = (
  params: PopupParams,
  options?: RequestOptions,
): Promise<string | undefined> =>
  request<string | undefined>(
    undefined,
    (webApp, resolve) => webApp.showPopup(params, (buttonId) => resolve(buttonId ?? undefined)),
    options,
  );

/**
 * Opens the QR scanner. Return `true` from `onScan` to close it.
 * Kept callback-based because one session can deliver many scans.
 * A safe no-op outside a supporting Eitaa client.
 */
export function eitaaShowScanQrPopup(
  params: ScanQrPopupParams,
  onScan: (data: string | null) => boolean | void,
): void {
  const webApp = getEitaaClient();
  if (!webApp?.showScanQrPopup) return;
  try {
    webApp.showScanQrPopup(params, onScan);
  } catch {
    // Unsupported client: stay a no-op instead of throwing.
  }
}

/** A safe no-op outside a supporting Eitaa client. */
export const eitaaCloseScanQrPopup = (): void => {
  const webApp = getEitaaClient();
  if (!webApp?.closeScanQrPopup) return;
  try {
    webApp.closeScanQrPopup();
  } catch {
    // Unsupported client.
  }
};
