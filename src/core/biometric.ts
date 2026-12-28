/**
 * Biometrics: Android only, SDK >= 1.6. Call {@link eitaaInitBiometric} first.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/biometric-manager
 */
import { request } from './request.js';
import { getEitaa } from './webapp.js';

export interface BiometricState {
  isInited: boolean;
  isBiometricAvailable: boolean;
  biometricType: 'unknown' | 'finger' | 'face';
  isAccessRequested: boolean;
  isAccessGranted: boolean;
  isBiometricTokenSaved: boolean;
  deviceId: string;
}

export interface BiometricAuthResult {
  isAuthenticated: boolean;
  token?: string;
}

let initializing: Promise<BiometricState | undefined> | undefined;

/**
 * Initializes the manager and resolves its state, or `undefined` if unsupported.
 * Concurrent calls share one native request.
 */
export function eitaaInitBiometric(): Promise<BiometricState | undefined> {
  initializing ??= request<BiometricState | undefined>(
    undefined,
    (webApp, resolve) => {
      const manager = webApp.BiometricManager;
      if (!manager) {
        resolve(undefined);
        return;
      }
      const read = (): void =>
        resolve({
          isInited: manager.isInited,
          isBiometricAvailable: manager.isBiometricAvailable,
          biometricType: manager.biometricType,
          isAccessRequested: manager.isAccessRequested,
          isAccessGranted: manager.isAccessGranted,
          isBiometricTokenSaved: manager.isBiometricTokenSaved,
          deviceId: manager.deviceId,
        });
      // The SDK does not call back again for an already initialized manager.
      if (manager.isInited) read();
      else manager.init(read);
    },
    undefined,
    '1.6',
  ).finally(() => {
    initializing = undefined;
  });
  return initializing;
}

/** @param reason Shown to the user (max 128 characters). */
export const eitaaRequestBiometricAccess = (reason?: string): Promise<boolean> =>
  request(false, (webApp, resolve) => {
    const manager = webApp.BiometricManager;
    if (!manager) resolve(false);
    else manager.requestAccess({ reason }, resolve);
  });

/** @param reason Shown to the user (max 128 characters). */
export const eitaaAuthenticateBiometric = (reason?: string): Promise<BiometricAuthResult> =>
  request<BiometricAuthResult>({ isAuthenticated: false }, (webApp, resolve) => {
    const manager = webApp.BiometricManager;
    if (!manager) resolve({ isAuthenticated: false });
    else
      manager.authenticate({ reason }, (isAuthenticated, token) =>
        resolve({ isAuthenticated, token: token ?? undefined }),
      );
  });

/** Saves a token in secure storage; an empty string deletes it. */
export const eitaaUpdateBiometricToken = (token: string): Promise<boolean> =>
  request(false, (webApp, resolve) => {
    const manager = webApp.BiometricManager;
    if (!manager) resolve(false);
    else manager.updateBiometricToken(token, resolve);
  });

/** Call from a user gesture, after {@link eitaaInitBiometric}. A no-op otherwise. */
export const eitaaOpenBiometricSettings = (): void => {
  const manager = getEitaa()?.BiometricManager;
  if (manager?.isInited && manager.isBiometricAvailable) manager.openSettings();
};
