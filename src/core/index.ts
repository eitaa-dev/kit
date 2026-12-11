export { SDK_URL, SDK_ORIGIN, SDK_ID } from './constants.js';
export { getEitaa, isEitaaAvailable } from './env.js';

export { loadEitaaScript, initEitaa } from './loader.js';
export type { LoadOptions, InitOptions } from './loader.js';

export { createEitaaStore } from './store.js';
export type { EitaaStore } from './store.js';

export { onEitaaEvent } from './events.js';

export {
  eitaaReady,
  eitaaExpand,
  eitaaClose,
  eitaaOpenLink,
  eitaaOpenEitaaLink,
  eitaaHapticImpact,
  eitaaHapticNotification,
  eitaaHapticSelection,
  eitaaShowAlert,
  eitaaShowConfirm,
  eitaaShowPopup,
  eitaaRequestWriteAccess,
} from './actions.js';
export {
  buildEitaaShareUrl,
  eitaaShareText,
  eitaaShareUrl,
  buildEitaaAppLink,
  getEitaaStartParam,
} from './links.js';
export type { EitaaAppLinkOptions } from './links.js';

// Full type surface of the official types package — type-only, zero runtime cost.
export type * from '@eitaa/webapp-types';
