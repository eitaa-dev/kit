import type { EitaaWebApp } from '@eitaa/webapp-types';
import { SDK_URL } from './constants.js';
import { getEitaa } from './webapp.js';

export interface LoadEitaaOptions {
  /** CSP nonce for the injected script. */
  nonce?: string;
  /**
   * @deprecated Ignored. A deadline used to discard queued work on slow networks;
   * loading now waits for the script however long it takes.
   */
  timeoutMs?: number;
}

/** Launch hash, captured at module evaluation — before any router can strip it. */
const launchHash = typeof window === 'undefined' ? '' : (window.location?.hash ?? '');
let hashRestored = false;

/** Puts the launch hash back if a router cleared it before the SDK executed. */
function preserveLaunchHash(): void {
  if (typeof window === 'undefined' || hashRestored) return;
  if (!launchHash.includes('tgWebAppData') || window.location.hash) return;
  // replaceState fires neither popstate nor hashchange, so routers never notice.
  window.history.replaceState(
    window.history.state,
    '',
    window.location.pathname + window.location.search + launchHash,
  );
  hashRestored = true;
}

/** Removes the hash again once the SDK has parsed it, leaving the router's URL intact. */
function restoreLaunchHash(): void {
  if (!hashRestored || typeof window === 'undefined') return;
  hashRestored = false;
  // Only undo our own change; never drop a hash the app set in the meantime.
  if (window.location.hash !== launchHash) return;
  window.history.replaceState(
    window.history.state,
    '',
    window.location.pathname + window.location.search,
  );
}

let pending: Promise<EitaaWebApp> | undefined;
let ticker: ReturnType<typeof setInterval> | undefined;
const failedScripts = new WeakSet<HTMLScriptElement>();

/**
 * Safety net for a script that was already in the document and finished loading before
 * we could attach listeners: its `load` event never fires again. Runs only while a load
 * is pending and never rejects — a slow network is not an error.
 */
function startTicker(check: () => void): void {
  if (ticker !== undefined) return;
  let ticks = 0;
  // Bounded: the race it covers resolves in milliseconds, and a blocked script must
  // not leave a timer polling forever. The load/error listeners stay armed regardless.
  ticker = setInterval(() => {
    ticks += 1;
    if (ticks > 20) {
      stopTicker();
      return;
    }
    check();
  }, 500);
}

function stopTicker(): void {
  clearInterval(ticker);
  ticker = undefined;
}

/**
 * Loads the SDK once and shares the promise between all callers.
 *
 * Reuses a `<script>` that already points at {@link SDK_URL} (for example one rendered
 * by `<EitaaScript />`), otherwise injects an `async` one. `crossOrigin` is never set:
 * the SDK endpoint does not send CORS headers.
 *
 * Never times out: queued work is never discarded. Only a definitive script failure
 * rejects, and that attempt is forgotten so the next call retries with a fresh script.
 *
 * @example const webApp = await loadEitaa();
 */
export function loadEitaa({ nonce }: LoadEitaaOptions = {}): Promise<EitaaWebApp> {
  const loaded = getEitaa();
  if (loaded) return Promise.resolve(loaded);
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('[eitaa] The SDK can only be loaded in a browser.'));
  }

  pending ??= new Promise<EitaaWebApp>((resolve, reject) => {
    preserveLaunchHash();

    const found = document.querySelector<HTMLScriptElement>(`script[src="${SDK_URL}"]`);
    const existing = found && !failedScripts.has(found) ? found : undefined;
    const script = existing ?? document.createElement('script');
    let settled = false;

    const succeed = (webApp: EitaaWebApp): void => {
      if (settled) return;
      settled = true;
      script.removeEventListener('load', onLoad);
      script.removeEventListener('error', onFail);
      stopTicker();
      pending = undefined;
      restoreLaunchHash();
      resolve(webApp);
    };
    const onLoad = (): void => {
      const webApp = getEitaa();
      if (webApp) succeed(webApp);
      else onFail();
    };
    const onFail = (): void => {
      if (settled) return;
      settled = true;
      script.removeEventListener('load', onLoad);
      script.removeEventListener('error', onFail);
      stopTicker();
      pending = undefined;
      // Drop a script we injected; never remove a framework-rendered node, only
      // remember it as failed so the next attempt injects a fresh one.
      if (existing) failedScripts.add(existing);
      else script.remove();
      reject(new Error('[eitaa] Failed to load the SDK.'));
    };

    script.addEventListener('load', onLoad);
    script.addEventListener('error', onFail);

    if (!existing) {
      script.src = SDK_URL;
      script.async = true;
      if (nonce) script.nonce = nonce;
      document.head.appendChild(script);
    }

    startTicker(() => {
      const webApp = getEitaa();
      if (webApp) succeed(webApp);
    });
  });

  return pending;
}

/**
 * Runs `setup` with the SDK: synchronously when it is already loaded (no flicker on
 * navigation), otherwise whenever loading succeeds — however late. A failed load is
 * retried with capped backoff while the consumer stays active, so a slow or briefly
 * offline network can never leave a mounted feature dead until reload.
 *
 * @returns A disposer that cancels pending work and runs the setup's cleanup. Idempotent.
 */
export function withEitaa(setup: (webApp: EitaaWebApp) => (() => void) | void): () => void {
  if (typeof document === 'undefined') return () => {};

  let active = true;
  let released = false;
  let cleanup: (() => void) | void;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let retryDelay = 1_000;

  const attempt = (): void => {
    if (!active) return;
    const webApp = getEitaa();
    if (webApp) {
      cleanup = setup(webApp);
      return;
    }
    void loadEitaa().then(
      (loaded) => {
        if (active) cleanup = setup(loaded);
      },
      () => {
        if (!active) return;
        timer = setTimeout(attempt, retryDelay);
        retryDelay = Math.min(retryDelay * 2, 30_000);
      },
    );
  };
  attempt();

  return () => {
    if (released) return;
    released = true;
    active = false;
    clearTimeout(timer);
    cleanup?.();
    cleanup = undefined;
  };
}
