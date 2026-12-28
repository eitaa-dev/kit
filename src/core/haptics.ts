/**
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/haptic-feedback
 */
import type { HapticImpactStyle, HapticNotificationType } from '@eitaa/webapp-types';
import { getEitaa } from './webapp.js';

export const eitaaHapticImpact = (style: HapticImpactStyle = 'medium'): void => {
  getEitaa()?.HapticFeedback?.impactOccurred(style);
};

export const eitaaHapticNotification = (type: HapticNotificationType): void => {
  getEitaa()?.HapticFeedback?.notificationOccurred(type);
};

/** Use while a selection changes (scrolling a picker), not when it is confirmed. */
export const eitaaHapticSelection = (): void => {
  getEitaa()?.HapticFeedback?.selectionChanged();
};
