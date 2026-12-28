/**
 * Public camelCase types, derived from `@eitaa/webapp-types` so they cannot drift.
 * @see https://github.com/eitaa-dev/types
 */
import type * as Sdk from '@eitaa/webapp-types';
import type { CamelKeys } from './case.js';

export type {
  EitaaWebApp,
  HapticImpactStyle,
  HapticNotificationType,
  HomeScreenStatus,
  PopupButton,
  WebAppEventType,
} from '@eitaa/webapp-types';

export type ThemeParams = CamelKeys<Sdk.ThemeParams>;
export type WebAppUser = CamelKeys<Sdk.WebAppUser>;
export type WebAppInitData = Omit<CamelKeys<Sdk.WebAppInitData>, 'user'> & { user?: WebAppUser };
export type PopupParams = Sdk.PopupParams;
export type ScanQrPopupParams = Sdk.ScanQrPopupParams;
export type OpenLinkOptions = CamelKeys<Sdk.OpenLinkOptions>;
export type OpenEitaaLinkOptions = CamelKeys<Sdk.OpenEitaaLinkOptions>;
export type CloseOptions = CamelKeys<Sdk.CloseOptions>;
export type DownloadFileParams = CamelKeys<Sdk.DownloadFileParams>;
export type BottomButtonParams = CamelKeys<Sdk.BottomButtonParams>;
export type RequestedContact = Sdk.RequestedContact;
export type SafeAreaInset = Sdk.SafeAreaInset;
export type AccelerometerOptions = CamelKeys<Sdk.AccelerometerStartParams>;
export type GyroscopeOptions = CamelKeys<Sdk.GyroscopeStartParams>;
export type DeviceOrientationOptions = CamelKeys<Sdk.DeviceOrientationStartParams>;

type SdkPayload<K extends Sdk.WebAppEventType> = Parameters<Sdk.WebAppEventMap[K]> extends [infer P]
  ? P
  : undefined;

/** camelCase payload of an SDK event (`undefined` for events without one). */
export type EitaaEventPayload<K extends Sdk.WebAppEventType> = CamelKeys<SdkPayload<K>>;

export type EitaaEventHandler<K extends Sdk.WebAppEventType> = (
  payload: EitaaEventPayload<K>,
) => void;
