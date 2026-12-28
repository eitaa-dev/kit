import { preinit } from 'react-dom';
import { SDK_URL } from '../core/constants.js';

export interface EitaaScriptProps {
  /** CSP nonce. */
  nonce?: string;
}

/**
 * Loads the SDK as early as possible without blocking parsing or hydration.
 * Renders nothing. Works in Server Components, SSR and client-only React.
 *
 * `preinit` fetches and executes the script (async, high priority); a separate
 * `preconnect` would add nothing to a request that starts immediately.
 *
 * In Next.js render it once in the root layout and add `suppressHydrationWarning` to
 * `<html>`, because the SDK writes CSS variables onto it.
 *
 * @see https://react.dev/reference/react-dom/preinit
 */
export function EitaaScript({ nonce }: EitaaScriptProps): null {
  preinit(SDK_URL, { as: 'script', fetchPriority: 'high', nonce });
  return null;
}
