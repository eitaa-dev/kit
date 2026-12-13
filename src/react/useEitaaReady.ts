'use client';

import { useEffect } from 'react';
import { withEitaa } from '../core/load.js';

/**
 * Calls `ready()` (and by default `expand()`) once the component has mounted and the SDK
 * is loaded. Put it in the component that renders your first meaningful UI.
 */
export function useEitaaReady({ expand = true }: { expand?: boolean } = {}): void {
  useEffect(
    () =>
      withEitaa((webApp) => {
        webApp.ready();
        if (expand) webApp.expand();
      }),
    [expand],
  );
}
