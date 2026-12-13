/**
 * Sensors (SDK >= 1.3). Each watcher returns a stop function. A sensor is shared: the
 * first watcher's options apply until every watcher has stopped.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/sensors
 */
import type { EitaaWebApp, WebAppEventType } from '@eitaa/webapp-types';
import { snakify } from './case.js';
import { withEitaa } from './load.js';
import { retain } from './retain.js';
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

function watch(
  event: WebAppEventType,
  sensorOf: (webApp: EitaaWebApp) => object,
  start: (webApp: EitaaWebApp) => void,
  stop: (webApp: EitaaWebApp) => void,
  emit: (webApp: EitaaWebApp) => void,
): () => void {
  return withEitaa((webApp) => {
    if (!webApp.isVersionAtLeast('1.3')) return;
    const listener = (): void => emit(webApp);
    webApp.onEvent(event, listener);
    const release = retain(
      sensorOf(webApp),
      () => start(webApp),
      () => stop(webApp),
    );
    return () => {
      webApp.offEvent(event, listener);
      release();
    };
  });
}

export function watchEitaaAccelerometer(
  onChange: (reading: MotionReading) => void,
  options: AccelerometerOptions = {},
): () => void {
  return watch(
    'accelerometerChanged',
    (w) => w.Accelerometer,
    (w) => w.Accelerometer.start(snakify(options)),
    (w) => w.Accelerometer.stop(),
    ({ Accelerometer: { x, y, z } }) => {
      if (x !== null && y !== null && z !== null) onChange({ x, y, z });
    },
  );
}

export function watchEitaaGyroscope(
  onChange: (reading: MotionReading) => void,
  options: GyroscopeOptions = {},
): () => void {
  return watch(
    'gyroscopeChanged',
    (w) => w.Gyroscope,
    (w) => w.Gyroscope.start(snakify(options)),
    (w) => w.Gyroscope.stop(),
    ({ Gyroscope: { x, y, z } }) => {
      if (x !== null && y !== null && z !== null) onChange({ x, y, z });
    },
  );
}

export function watchEitaaDeviceOrientation(
  onChange: (reading: OrientationReading) => void,
  options: DeviceOrientationOptions = {},
): () => void {
  return watch(
    'deviceOrientationChanged',
    (w) => w.DeviceOrientation,
    (w) => w.DeviceOrientation.start(snakify(options)),
    (w) => w.DeviceOrientation.stop(),
    ({ DeviceOrientation: { absolute, alpha, beta, gamma } }) => {
      if (alpha !== null && beta !== null && gamma !== null) {
        onChange({ isAbsolute: absolute, alpha, beta, gamma });
      }
    },
  );
}
