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
 * In Next.js render it once in the root layout, and add `suppressHydrationWarning` to
 * `<html>` because the SDK writes CSS variables onto it.
 *
 * No `preconnect`/`preload` is emitted: the script is requested immediately, so an extra
 * hint would gain nothing.
 *
 * @see https://react.dev/reference/react-dom/preinit
 */
export function EitaaScript({ nonce }: EitaaScriptProps): null {
  preconnect(SDK_ORIGIN);
  preinit(SDK_URL, { as: 'script', fetchPriority: 'high', nonce });
  return null;
}
