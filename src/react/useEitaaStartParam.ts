'use client';

import { getEitaaStartParam } from '../core/links.js';
import { createEitaaHook } from './store.js';

/** Launch parameter of the deep link that opened the app. */
export const useEitaaStartParam: () => string | undefined = /* @__PURE__ */ createEitaaHook<
  string | undefined
>([], getEitaaStartParam, undefined);
