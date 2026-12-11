'use client';

export { EitaaScript } from './EitaaScript.js';
export type { EitaaScriptProps } from './EitaaScript.js';

export {
  useEitaa,
  useEitaaAvailable,
  useEitaaColorScheme,
  useEitaaTheme,
  useEitaaViewport,
  useEitaaInitData,
  useEitaaStartParam,
  useEitaaEvent,
  useEitaaMainButton,
  useEitaaSecondaryButton,
  useEitaaBackButton,
  useEitaaSettingsButton,
} from './hooks.js';

export type { EitaaViewport, EitaaInitData } from './stores.js';
