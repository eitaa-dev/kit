'use client';

import { useCallback, useTransition } from 'react';

/**
 * Runs an async action inside a transition and exposes its pending state.
 * Errors reject the returned promise. State updates made after an `await` in your own
 * code need their own `startTransition`.
 *
 * @example
 * const [confirm, isPending] = useEitaaAction(eitaaShowConfirm);
 * const isConfirmed = await confirm('Delete?');
 *
 * @see https://react.dev/reference/react/useTransition
 */
export function useEitaaAction<A extends unknown[], R>(
  action: (...args: A) => Promise<R>,
): [run: (...args: A) => Promise<R>, isPending: boolean] {
  const [isPending, startTransition] = useTransition();

  const run = useCallback(
    (...args: A): Promise<R> =>
      new Promise((resolve, reject) => {
        startTransition(async () => {
          try {
            resolve(await action(...args));
          } catch (error) {
            reject(error);
          }
        });
      }),
    [action],
  );

  return [run, isPending];
}
