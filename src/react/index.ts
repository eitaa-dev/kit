// No 'use client' here: each hook file declares it, so `EitaaScript` stays server-safe.
export { EitaaScript, type EitaaScriptProps } from './EitaaScript.js';
export { useEitaa } from './useEitaa.js';
export { useEitaaAction } from './useEitaaAction.js';
export { useEitaaAvailable } from './useEitaaAvailable.js';
export {
  type BottomButtonOptions,
  useEitaaMainButton,
  useEitaaSecondaryButton,
} from './useEitaaBottomButton.js';
export { useEitaaColorScheme } from './useEitaaColorScheme.js';
export { useEitaaEvent } from './useEitaaEvent.js';
export { useEitaaBackButton, useEitaaSettingsButton } from './useEitaaHeaderButton.js';
export { type EitaaInitData, useEitaaInitData } from './useEitaaInitData.js';
export { useEitaaReady } from './useEitaaReady.js';
export { useEitaaContentSafeArea, useEitaaSafeArea } from './useEitaaSafeArea.js';
export {
  type MotionSensorOptions,
  useEitaaAccelerometer,
  useEitaaDeviceOrientation,
  useEitaaGyroscope,
} from './useEitaaSensors.js';
export { useEitaaStartParam } from './useEitaaStartParam.js';
export { useEitaaTheme } from './useEitaaTheme.js';
export { type EitaaViewport, useEitaaViewport } from './useEitaaViewport.js';
export { useEitaaActive, useEitaaFullscreen } from './useEitaaWindowState.js';
