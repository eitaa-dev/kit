'use client';

import { createEitaaHook } from './store.js';

/** Current color scheme; `'light'` until loaded. Prefer CSS variables for styling. */
export const useEitaaColorScheme: () => 'light' | 'dark' = /* @__PURE__ */ createEitaaHook<
  'light' | 'dark'
>(['themeChanged'], (webApp) => webApp.colorScheme, 'light');
