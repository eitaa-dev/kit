import { preconnect, preinit } from 'react-dom';
import { SDK_ORIGIN, SDK_URL } from '../core/constants.js';

export interface EitaaScriptProps {
  /** CSP nonce. */
  nonce?: string;
}

/**
 * Loads the SDK as early as possible without blocking parsing or hydration.
 * Renders nothing. Works in Server Components, SSR and client-only React.
 *
 * Emits a `preconnect` to the SDK origin and `preinit`s the script itself, so the
 * browser discovers and fetches it immediately (async, high priority).
 *
 * In Next.js render it once in the root layout (App Router) or `_app` (Pages Router),
 * and add `suppressHydrationWarning` to `<html>` because the SDK writes CSS variables
 * onto it.
 *
 * @see https://react.dev/reference/react-dom/preinit
 */
export function EitaaScript({ nonce }: EitaaScriptProps): null {
  preconnect(SDK_ORIGIN);
  preinit(SDK_URL, { as: 'script', fetchPriority: 'high', nonce });
  return null;
}