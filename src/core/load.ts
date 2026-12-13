import type { EitaaWebApp } from '@eitaa/webapp-types';
import { SDK_URL } from './constants.js';
import { getEitaa } from './webapp.js';

export interface LoadEitaaOptions {
  /** CSP nonce for the injected script. */
  nonce?: string;
  /** Reject after this many milliseconds. @default 15000 */
  timeoutMs?: number;
}

let pending: Promise<EitaaWebApp> | undefined;

/**
 * Loads the SDK once and shares the promise between all callers.
 *
 * Reuses a `<script>` that already points at {@link SDK_URL} (for example one rendered
 * by `<EitaaScript />`), otherwise injects an `async` one. `crossOrigin` is never set:
 * the SDK endpoint is not loaded in CORS mode.
 *
 * A failed or timed-out attempt is forgotten, so calling again retries.
 *
 * @example const webApp = await loadEitaa();
 */
export function loadEitaa({
  nonce,
  timeoutMs = 15_000,
}: LoadEitaaOptions = {}): Promise<EitaaWebApp> {
  const loaded = getEitaa();
  if (loaded) return Promise.resolve(loaded);
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('[eitaa] The SDK can only be loaded in a browser.'));
  }

  pending ??= new Promise<EitaaWebApp>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SDK_URL}"]`);
    const script = existing ?? document.createElement('script');

    const settle = (event?: Event): void => {
      clearTimeout(timer);
      script.removeEventListener('load', settle);
      script.removeEventListener('error', settle);

      const webApp = getEitaa();
      if (webApp) {
        resolve(webApp);
        return;
      }
      pending = undefined;
      // Keep a merely slow script; drop one we injected that has definitely failed.
      // Never remove an existing (e.g. React-rendered) node behind the framework's back.
      if (event && !existing) script.remove();
      reject(new Error('[eitaa] Failed to load the SDK.'));
    };

    const timer = setTimeout(settle, timeoutMs);
    script.addEventListener('load', settle);
    script.addEventListener('error', settle);

    if (!existing) {
      script.src = SDK_URL;
      script.async = true;
      if (nonce) script.nonce = nonce;
      document.head.appendChild(script);
    }
  });

  return pending;
}

/**
 * Runs `setup` with the SDK: synchronously when it is already loaded (no flicker on
 * navigation), otherwise after loading it.
 *
 * @returns A disposer that cancels a pending setup or runs the cleanup returned by it.
 */
export function withEitaa(setup: (webApp: EitaaWebApp) => (() => void) | void): () => void {
  let active = true;
  let cleanup: (() => void) | void;
  const run = (webApp: EitaaWebApp): void => {
    if (active) cleanup = setup(webApp);
  };

  const webApp = getEitaa();
  if (webApp) run(webApp);
  // A load failure leaves the feature off; call `loadEitaa()` to observe the error.
  else void loadEitaa().then(run, () => {});

  return () => {
    active = false;
    cleanup?.();
  };
}
