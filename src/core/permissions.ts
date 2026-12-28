import { request } from './request.js';
import type { HomeScreenStatus, RequestedContact } from './types.js';

export interface ContactResult {
  isShared: boolean;
  /** Validate `contact.response` on the server; never trust `responseUnsafe`. */
  contact?: RequestedContact;
}

/** Asks to let the app message the user. */
export const eitaaRequestWriteAccess = (): Promise<boolean> =>
  request(false, (webApp, resolve) => webApp.requestWriteAccess(resolve));

/**
 * Asks for the user's phone number. Do not use it as the only login factor.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/init-data
 */
export const eitaaRequestContact = (): Promise<ContactResult> =>
  request<ContactResult>({ isShared: false }, (webApp, resolve) =>
    webApp.requestContact((isShared, contact) => resolve({ isShared, contact })),
  );

/** SDK >= 1.3. Resolves `'unsupported'` outside Eitaa or on older clients. */
export const eitaaCheckHomeScreenStatus = (): Promise<HomeScreenStatus> =>
  request<HomeScreenStatus>(
    'unsupported',
    (webApp, resolve) => webApp.checkHomeScreenStatus(resolve),
    undefined,
    '1.3',
  );

/**
 * Calls a custom server method. SDK-only: not part of the public docs.
 * Rejects with the SDK error string; resolves `undefined` outside Eitaa.
 */
export function eitaaInvokeCustomMethod(
  method: string,
  params?: Record<string, unknown>,
): Promise<unknown> {
  return request<{ error: string | null; result: unknown }>(
    { error: null, result: undefined },
    (webApp, resolve) =>
      webApp.invokeCustomMethod(method, params, (error, result) => resolve({ error, result })),
  ).then(({ error, result }) => {
    if (error) throw new Error(error);
    return result;
  });
}
