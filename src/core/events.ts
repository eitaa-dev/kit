import type { WebAppEventMap, WebAppEventType } from '@eitaa/webapp-types';
import { camelize } from './case.js';
import { withEitaa } from './load.js';
import type { EitaaEventHandler, EitaaEventPayload } from './types.js';

/**
 * Subscribes to an SDK event, waiting for the SDK if needed. Payload keys are camelCase.
 *
 * @returns An unsubscribe function, safe to call before the SDK has loaded.
 * @example const off = onEitaaEvent('popupClosed', ({ buttonId }) => {});
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/events
 */
export function onEitaaEvent<K extends WebAppEventType>(
  type: K,
  handler: EitaaEventHandler<K>,
): () => void {
  return withEitaa((webApp) => {
    const listener = ((params?: object) => {
      handler((params && camelize(params)) as EitaaEventPayload<K>);
    }) as WebAppEventMap[K];
    webApp.onEvent(type, listener);
    return () => webApp.offEvent(type, listener);
  });
}
