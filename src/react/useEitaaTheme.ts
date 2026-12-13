'use client';

import { camelize } from '../core/case.js';
import type { ThemeParams } from '../core/types.js';
import { createEitaaHook } from './store.js';

/**
 * Theme colors with camelCase keys (`bgColor`, `buttonTextColor`, ...).
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/theme-params
 */
export const useEitaaTheme: () => ThemeParams = /* @__PURE__ */ createEitaaHook<ThemeParams>(
  ['themeChanged'],
  (webApp) => camelize(webApp.themeParams),
  {},
);
