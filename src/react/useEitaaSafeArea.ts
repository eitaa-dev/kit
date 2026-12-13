'use client';

import type { SafeAreaInset } from '../core/types.js';
import { createEitaaHook } from './store.js';

const ZERO: SafeAreaInset = { top: 0, bottom: 0, left: 0, right: 0 };

/** Device safe-area insets (notch, system bars). */
export const useEitaaSafeArea: () => SafeAreaInset = /* @__PURE__ */ createEitaaHook<SafeAreaInset>(
  ['safeAreaChanged'],
  (webApp) => ({ ...(webApp.safeAreaInset ?? ZERO) }),
  ZERO,
);

/** Insets that avoid Eitaa's own UI. */
export const useEitaaContentSafeArea: () => SafeAreaInset =
  /* @__PURE__ */ createEitaaHook<SafeAreaInset>(
    ['contentSafeAreaChanged'],
    (webApp) => ({ ...(webApp.contentSafeAreaInset ?? ZERO) }),
    ZERO,
  );
