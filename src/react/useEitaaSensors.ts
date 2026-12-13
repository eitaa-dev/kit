'use client';

import { useEffect, useEffectEvent } from 'react';
import {
  type MotionReading,
  type OrientationReading,
  watchEitaaAccelerometer,
  watchEitaaDeviceOrientation,
  watchEitaaGyroscope,
} from '../core/sensors.js';
import type { DeviceOrientationOptions } from '../core/types.js';

export interface MotionSensorOptions {
  /** 20-1000 ms. @default 1000 */
  refreshRate?: number;
  /** @default true */
  isEnabled?: boolean;
}

/** Delivers readings to a callback; the hook itself never re-renders. */
export function useEitaaAccelerometer(
  onChange: (reading: MotionReading) => void,
  { refreshRate, isEnabled = true }: MotionSensorOptions = {},
): void {
  const handle = useEffectEvent(onChange);
  useEffect(() => {
    if (isEnabled) return watchEitaaAccelerometer((r) => handle(r), { refreshRate });
  }, [refreshRate, isEnabled]);
}

export function useEitaaGyroscope(
  onChange: (reading: MotionReading) => void,
  { refreshRate, isEnabled = true }: MotionSensorOptions = {},
): void {
  const handle = useEffectEvent(onChange);
  useEffect(() => {
    if (isEnabled) return watchEitaaGyroscope((r) => handle(r), { refreshRate });
  }, [refreshRate, isEnabled]);
}

export function useEitaaDeviceOrientation(
  onChange: (reading: OrientationReading) => void,
  {
    refreshRate,
    needAbsolute,
    isEnabled = true,
  }: DeviceOrientationOptions & { isEnabled?: boolean } = {},
): void {
  const handle = useEffectEvent(onChange);
  useEffect(() => {
    if (isEnabled) {
      return watchEitaaDeviceOrientation((r) => handle(r), { refreshRate, needAbsolute });
    }
  }, [refreshRate, needAbsolute, isEnabled]);
}
