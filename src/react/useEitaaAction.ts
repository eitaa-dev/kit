'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/**
 * Runs an async action and exposes its pending state. `run` keeps the same identity for
 * the component's lifetime, even when `action` is an inline function.
 *
 * Deliberately not `useTransition`: React batches all pending transitions together, so a
 * long-lived native popup would hold back unrelated transitions (and navigation).
 *
 * @example
 * const [confirm, isPending] = useEitaaAction(eitaaShowConfirm);
 * const isConfirmed = await confirm('Delete?');
 */
export function useEitaaAction<A extends unknown[], R>(
  action: (...args: A) => Promise<R>,
): [run: (...args: A) => Promise<R>, isPending: boolean] {
  const [isPending, setIsPending] = useState(false);
  // Counted in a ref: overlapping runs must not re-render while already pending.
  const pendingCount = useRef(0);
  const latest = useRef(action);
  useLayoutEffect(() => {
    latest.current = action;
  });

  const run = useCallback((...args: A): Promise<R> => {
    pendingCount.current += 1;
    setIsPending(true);
    // The executor runs synchronously (keeping the user gesture) and turns a synchronous
    // throw into a rejection, so the pending state can never get stuck.
    return new Promise<R>((resolve) => resolve(latest.current(...args))).finally(() => {
      pendingCount.current -= 1;
      if (!pendingCount.current) setIsPending(false);
    });
  }, []);

  return [run, isPending];
}
