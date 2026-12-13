'use client';

import type { WebAppEventType } from '@eitaa/webapp-types';
import { useEffect, useEffectEvent } from 'react';
import { onEitaaEvent } from '../core/events.js';
import type { EitaaEventHandler } from '../core/types.js';

/**
 * Subscribes for the component's lifetime without causing renders. The handler always
 * sees fresh props/state and changing it never resubscribes.
 *
 * Wrap expensive state updates in `startTransition`.
 *
 * @see https://react.dev/reference/react/useEffectEvent
 */
export function useEitaaEvent<K extends WebAppEventType>(
  type: K,
  handler: EitaaEventHandler<K>,
): void {
  const onEvent = useEffectEvent(handler);
  useEffect(() => onEitaaEvent(type, (payload) => onEvent(payload)), [type]);
}
