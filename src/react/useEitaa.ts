'use client';

import type { EitaaWebApp } from '@eitaa/webapp-types';
import { createEitaaHook } from './store.js';

/** The raw SDK instance; `undefined` until loaded. */
export const useEitaa: () => EitaaWebApp | undefined = /* @__PURE__ */ createEitaaHook<
  EitaaWebApp | undefined
>([], (webApp) => webApp, undefined);
