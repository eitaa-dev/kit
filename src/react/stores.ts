'use client';

import type { EitaaWebApp, ThemeParams, WebAppInitData, WebAppUser } from '@eitaa/webapp-types';
import { isEitaaAvailable } from '../core/env.js';
import { createEitaaStore } from '../core/store.js';

/** The SDK singleton (reference is stable for the whole session). */
export const eitaaStore = createEitaaStore<EitaaWebApp | undefined>([], (eitaa) => eitaa, undefined);

/** Whether we are inside a real Eitaa client. */
export const availableStore = createEitaaStore<boolean>([], () => isEitaaAvailable(), false);

/** Reactive color scheme. */
export const colorSchemeStore = createEitaaStore<'light' | 'dark'>(
  ['themeChanged'],
  (eitaa) => eitaa.colorScheme,
  'light',
);

const EMPTY_THEME: ThemeParams = {};
/** Reactive theme params (spread captures in-place mutations too). */
export const themeStore = createEitaaStore<ThemeParams>(
  ['themeChanged'],
  (eitaa) => ({ ...eitaa.themeParams }),
  EMPTY_THEME,
);

/** Reactive viewport snapshot. */
export interface EitaaViewport {
  height: number;
  stableHeight: number;
  isExpanded: boolean;
}
const SERVER_VIEWPORT: EitaaViewport = { height: 0, stableHeight: 0, isExpanded: false };
export const viewportStore = createEitaaStore<EitaaViewport>(
  ['viewportChanged'],
  (eitaa) => ({
    height: eitaa.viewportHeight,
    stableHeight: eitaa.viewportStableHeight,
    isExpanded: eitaa.isExpanded,
  }),
  SERVER_VIEWPORT,
);

/** Static init data snapshot (never changes during a session). */
export interface EitaaInitData {
  initData: string;
  initDataUnsafe: WebAppInitData;
  user: WebAppUser | undefined;
}
export const initDataStore = createEitaaStore<EitaaInitData | undefined>(
  [],
  (eitaa) => ({
    initData: eitaa.initData,
    initDataUnsafe: eitaa.initDataUnsafe,
    user: eitaa.initDataUnsafe?.user,
  }),
  undefined,
);

/** Launch data (`start_param`) — static per session. */
export const startParamStore = createEitaaStore<string | undefined>(
  [],
  (eitaa) => eitaa.initDataUnsafe.start_param,
  undefined,
);
