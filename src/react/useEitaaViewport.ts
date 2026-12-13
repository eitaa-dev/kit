'use client';

import { createEitaaHook } from './store.js';

export interface EitaaViewport {
  height: number;
  stableHeight: number;
  isExpanded: boolean;
}

/**
 * Viewport size. It changes continuously while dragging; for layout only, use the CSS
 * variables `--tg-viewport-height` / `--tg-viewport-stable-height` (zero re-renders).
 */
export const useEitaaViewport: () => EitaaViewport = /* @__PURE__ */ createEitaaHook<EitaaViewport>(
  ['viewportChanged'],
  (webApp) => ({
    height: webApp.viewportHeight,
    stableHeight: webApp.viewportStableHeight,
    isExpanded: webApp.isExpanded,
  }),
  { height: 0, stableHeight: 0, isExpanded: false },
);
