'use client';

import { camelize } from '../core/case.js';
import type { WebAppInitData } from '../core/types.js';
import { createEitaaHook } from './store.js';

export interface EitaaInitData {
  /** Raw signed string: send this to your server. */
  initData: string;
  /** Unverified, for display only. */
  initDataUnsafe: WebAppInitData;
  user: WebAppInitData['user'];
}

/**
 * Launch data, read once per session. `undefined` before the SDK loads and outside Eitaa.
 * Never authorize from `initDataUnsafe`; validate `initData` with `/server`.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/init-data
 */
export const useEitaaInitData: () => EitaaInitData | undefined = /* @__PURE__ */ createEitaaHook<
  EitaaInitData | undefined
>(
  [],
  (webApp) => {
    if (!webApp.initData) return undefined;
    const { user: rawUser, ...rest } = webApp.initDataUnsafe;
    const user = rawUser && camelize(rawUser);
    return {
      initData: webApp.initData,
      // The SDK may hand `auth_date` over as a numeric string.
      initDataUnsafe: { ...camelize(rest), authDate: Number(rest.auth_date), user },
      user,
    };
  },
  undefined,
);
