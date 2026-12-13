'use client';

import { createEitaaHook } from './store.js';

/** Whether the app is focused. Useful to pause work while minimized. */
export const useEitaaActive: () => boolean = /* @__PURE__ */ createEitaaHook(
  ['activated', 'deactivated'],
  (webApp) => webApp.isActive ?? true,
  true,
);

export const useEitaaFullscreen: () => boolean = /* @__PURE__ */ createEitaaHook(
  ['fullscreenChanged'],
  (webApp) => webApp.isFullscreen ?? false,
  false,
);
