'use client';

import { useCallback, useRef, useState } from 'react';

/**
 * Runs an async action and exposes its pending state.
 *
 * Deliberately not `useTransition`: React batches all pending transitions together, so
 * a long-lived native popup would block unrelated transitions (and navigation) until
 * it closes. Plain state keeps the rest of the UI responsive.
 *
 * Errors reject the returned promise; concurrent runs are counted.
 *
 * @example
 * const [confirm, isPending] = useEitaaAction(eitaaShowConfirm);
 * const isConfirmed = await confirm('Delete?');
 */
export function useEitaaAction<A extends unknown[], R>(
  action: (...args: A) => Promise<R>,
): [run: (...args: A) => Promise<R>, isPending: boolean] {
  const [isPending, setIsPending] = useState(false);
  const pendingCount = useRef(0);

  const run = useCallback(
    (...args: A): Promise<R> => {
      pendingCount.current += 1;
      setIsPending(true);
      return action(...args).finally(() => {
        pendingCount.current -= 1;
        if (pendingCount.current === 0) setIsPending(false);
      });
    },
    [action],
  );

  return [run, isPending];
}