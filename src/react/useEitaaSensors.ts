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

function useSensor<T>(
  watch: (onChange: (reading: T) => void, options: DeviceOrientationOptions) => () => void,
  onChange: (reading: T) => void,
  isEnabled: boolean,
  refreshRate: number | undefined,
  needAbsolute?: boolean,
): void {
  const handle = useEffectEvent(onChange);
  useEffect(() => {
    if (isEnabled) return watch((reading) => handle(reading), { refreshRate, needAbsolute });
  }, [watch, isEnabled, refreshRate, needAbsolute]);
}

/** Delivers readings to a callback; the hook itself never re-renders. */
export function useEitaaAccelerometer(
  onChange: (reading: MotionReading) => void,
  { refreshRate, isEnabled = true }: MotionSensorOptions = {},
): void {
  useSensor(watchEitaaAccelerometer, onChange, isEnabled, refreshRate);
}

/** Delivers readings to a callback; the hook itself never re-renders. */
export function useEitaaGyroscope(
  onChange: (reading: MotionReading) => void,
  { refreshRate, isEnabled = true }: MotionSensorOptions = {},
): void {
  useSensor(watchEitaaGyroscope, onChange, isEnabled, refreshRate);
}

/** Delivers readings to a callback; the hook itself never re-renders. */
export function useEitaaDeviceOrientation(
  onChange: (reading: OrientationReading) => void,
  {
    refreshRate,
    needAbsolute,
    isEnabled = true,
  }: DeviceOrientationOptions & { isEnabled?: boolean } = {},
): void {
  useSensor(watchEitaaDeviceOrientation, onChange, isEnabled, refreshRate, needAbsolute);
}
