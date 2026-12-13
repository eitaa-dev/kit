'use client';

import { createEitaaHook } from './store.js';

/** Whether the app runs inside a real Eitaa client. `false` until known. */
export const useEitaaAvailable: () => boolean = /* @__PURE__ */ createEitaaHook(
  [],
  (webApp) => webApp.platform !== 'unknown',
  false,
);
