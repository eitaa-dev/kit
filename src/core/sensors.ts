/**
 * Sensors (SDK >= 1.3). Each watcher returns a stop function. A sensor is shared: it runs
 * at the fastest rate any watcher asks for, and stops with the last one.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/sensors
 */
import type { EitaaWebApp } from '@eitaa/webapp-types';
import { onEitaaEvent } from './events.js';
import { withEitaa } from './load.js';
import type { AccelerometerOptions, DeviceOrientationOptions, GyroscopeOptions } from './types.js';

export interface MotionReading {
  x: number;
  y: number;
  z: number;
}

export interface OrientationReading {
  isAbsolute: boolean;
  alpha: number;
  beta: number;
  gamma: number;
}

type SensorName = 'Accelerometer' | 'Gyroscope' | 'DeviceOrientation';

interface SensorState {
  watchers: Set<DeviceOrientationOptions>;
  /** Parameters the native sensor is running with; empty when stopped. */
  applied: string;
  isQueued: boolean;
}

const sensors = /* @__PURE__ */ new Map<SensorName, SensorState>();

/** Batched, so a remount or StrictMode double effect sends nothing to the bridge. */
function sync(webApp: EitaaWebApp, name: SensorName, state: SensorState): void {
  if (state.isQueued) return;
  state.isQueued = true;
  queueMicrotask(() => {
    state.isQueued = false;
    let rate = 1000;
    let absolute = false;
    for (const watcher of state.watchers) {
      rate = Math.min(rate, watcher.refreshRate ?? 1000);
      absolute ||= !!watcher.needAbsolute;
    }
    rate = Math.max(rate, 20);
    const next = state.watchers.size ? `${rate},${absolute}` : '';
    if (next === state.applied) return;
    const sensor = webApp[name];
    if (state.applied) sensor.stop();
    state.applied = next;
    if (next) sensor.start({ refresh_rate: rate, need_absolute: absolute });
  });
}

function watch(
  name: SensorName,
  event: 'accelerometerChanged' | 'gyroscopeChanged' | 'deviceOrientationChanged',
  options: DeviceOrientationOptions,
  emit: (webApp: EitaaWebApp) => void,
): () => void {
  return withEitaa((webApp) => {
    if (!webApp.isVersionAtLeast('1.3')) return;
    const state = sensors.get(name) ?? { watchers: new Set(), applied: '', isQueued: false };
    sensors.set(name, state);
    const off = onEitaaEvent(event, () => emit(webApp));
    const watcher = { ...options };
    state.watchers.add(watcher);
    sync(webApp, name, state);
    return () => {
      off();
      state.watchers.delete(watcher);
      sync(webApp, name, state);
    };
  });
}

export function watchEitaaAccelerometer(
  onChange: (reading: MotionReading) => void,
  options: AccelerometerOptions = {},
): () => void {
  return watch('Accelerometer', 'accelerometerChanged', options, ({ Accelerometer }) => {
    const { x, y, z } = Accelerometer;
    if (x !== null && y !== null && z !== null) onChange({ x, y, z });
  });
}

export function watchEitaaGyroscope(
  onChange: (reading: MotionReading) => void,
  options: GyroscopeOptions = {},
): () => void {
  return watch('Gyroscope', 'gyroscopeChanged', options, ({ Gyroscope }) => {
    const { x, y, z } = Gyroscope;
    if (x !== null && y !== null && z !== null) onChange({ x, y, z });
  });
}

export function watchEitaaDeviceOrientation(
  onChange: (reading: OrientationReading) => void,
  options: DeviceOrientationOptions = {},
): () => void {
  return watch(
    'DeviceOrientation',
    'deviceOrientationChanged',
    options,
    ({ DeviceOrientation }) => {
      const { absolute, alpha, beta, gamma } = DeviceOrientation;
      if (alpha !== null && beta !== null && gamma !== null) {
        onChange({ isAbsolute: absolute, alpha, beta, gamma });
      }
    },
  );
}
