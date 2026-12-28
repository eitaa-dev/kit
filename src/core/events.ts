import type { WebAppEventMap, WebAppEventType } from '@eitaa/webapp-types';
import { camelize } from './case.js';
import { withEitaa } from './load.js';
import type { EitaaEventHandler, EitaaEventPayload } from './types.js';

type Listener = (payload: unknown) => void;

// The event hub: exactly one SDK listener per event type, shared by every hook and
// helper. It stays attached for the session, so the SDK's handler array is never
// mutated while it is being iterated.
const channels = /* @__PURE__ */ new Map<WebAppEventType, Set<Listener>>();

/**
 * Subscribes to an SDK event, waiting for the SDK if needed. Payload keys are camelCase.
 * Safe to unsubscribe from inside a handler and before the SDK has loaded.
 *
 * @returns An idempotent unsubscribe function.
 * @example const off = onEitaaEvent('popupClosed', ({ buttonId }) => {});
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/events
 */
export function onEitaaEvent<K extends WebAppEventType>(
  type: K,
  handler: EitaaEventHandler<K>,
): () => void {
  return withEitaa((webApp) => {
    let listeners = channels.get(type);
    if (!listeners) {
      const created = new Set<Listener>();
      channels.set(type, created);
      listeners = created;
      webApp.onEvent(type, ((params?: object) => {
        const payload = params && camelize(params);
        // Snapshot: a listener added during dispatch must not see this event.
        for (const listener of [...created]) {
          if (!created.has(listener)) continue;
          try {
            listener(payload);
          } catch (error) {
            // Surface it without stopping the other listeners.
            setTimeout(() => {
              throw error;
            });
          }
        }
      }) as WebAppEventMap[K]);
    }
    // A fresh closure per subscription, so the same handler can subscribe twice.
    const listener: Listener = (payload) => handler(payload as EitaaEventPayload<K>);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  });
}
