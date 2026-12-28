import type { EitaaWebApp } from '@eitaa/webapp-types';
import { SDK_URL } from './constants.js';
import { getEitaa } from './webapp.js';

export interface LoadEitaaOptions {
  /** CSP nonce for the injected script. */
  nonce?: string;
  /** @deprecated Ignored: loading waits for the script however long it takes. */
  timeoutMs?: number;
}

/**
 * Deadline used only when a foreign `<script>` is found after `window.load`: its `error`
 * event may already have fired, and nothing else would ever settle the promise.
 */
const STALE_SCRIPT_MS = 20_000;

/** Captured at module evaluation, before any router can strip it. */
const launchHash = typeof window === 'undefined' ? '' : (window.location?.hash ?? '');

let pending: Promise<EitaaWebApp> | undefined;
const failedScripts = /* @__PURE__ */ new WeakSet<HTMLScriptElement>();

/**
 * Puts the launch hash back if a router cleared it before the SDK executed.
 * Returns a function that undoes exactly that change.
 */
function exposeLaunchHash(): () => void {
  const { location, history } = window;
  if (location.hash || !launchHash.includes('tgWebAppData')) return () => {};
  const write = (hash: string): void =>
    history.replaceState(history.state, '', location.pathname + location.search + hash);
  write(launchHash);
  return () => {
    // Never drop a hash the app has set in the meantime.
    if (location.hash === launchHash) write('');
  };
}

/**
 * Loads the SDK once and shares the promise between all callers.
 *
 * Reuses a `<script>` that already points at {@link SDK_URL} (for example the one from
 * `<EitaaScript />`), otherwise injects an `async` one. `crossOrigin` is never set: the
 * SDK endpoint does not send CORS headers.
 *
 * Rejects only when the script has definitively failed; the next call then retries.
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
    const restoreHash = exposeLaunchHash();
    const found = [
      ...document.querySelectorAll<HTMLScriptElement>(`script[src^="${SDK_URL}"]`),
    ].find((node) => !failedScripts.has(node));
    const script = found ?? document.createElement('script');
    let timer: ReturnType<typeof setTimeout> | undefined;

    const settle = (): void => {
      clearTimeout(timer);
      script.removeEventListener('load', settle);
      script.removeEventListener('error', settle);
      window.removeEventListener('load', settle);
      pending = undefined;
      restoreHash();
      const webApp = getEitaa();
      if (webApp) {
        resolve(webApp);
        return;
      }
      // Remove only our own node; a framework-rendered one is just skipped next time.
      if (found) failedScripts.add(script);
      else script.remove();
      reject(new Error('[eitaa] Failed to load the SDK.'));
    };

    script.addEventListener('load', settle);
    script.addEventListener('error', settle);

    if (!found) {
      script.src = SDK_URL;
      script.async = true;
      if (nonce) script.nonce = nonce;
      document.head.appendChild(script);
    } else if (document.readyState === 'complete') {
      timer = setTimeout(settle, STALE_SCRIPT_MS);
    } else {
      // Every script in the document has run or failed once `window.load` fires.
      window.addEventListener('load', settle);
    }
  });

  return pending;
}

type Task = (webApp: EitaaWebApp) => void;

// One queue and one retry timer for every waiting consumer.
const queue = /* @__PURE__ */ new Set<Task>();
let isDraining = false;
let retryDelay = 1_000;

function drain(): void {
  isDraining = true;
  loadEitaa().then(
    (webApp) => {
      isDraining = false;
      retryDelay = 1_000;
      // One microtask per consumer: an error in one never stops the others.
      for (const task of queue) queueMicrotask(() => task(webApp));
      queue.clear();
    },
    () => {
      setTimeout(() => {
        isDraining = false;
        if (queue.size) drain();
      }, retryDelay);
      retryDelay = Math.min(retryDelay * 2, 30_000);
    },
  );
}

/**
 * Runs `setup` with the SDK: synchronously when it is already loaded, otherwise as soon
 * as loading succeeds. A failed load is retried with capped backoff (1 s to 30 s) while
 * at least one consumer is still waiting.
 *
 * @returns An idempotent disposer that cancels pending work and runs the setup's cleanup.
 */
export function withEitaa(setup: (webApp: EitaaWebApp) => (() => void) | void): () => void {
  if (typeof document === 'undefined') return () => {};

  let isActive = true;
  let cleanup: (() => void) | void;
  const task: Task = (webApp) => {
    if (!isActive) return;
    const result = setup(webApp);
    // `setup` may have disposed itself re-entrantly.
    if (isActive) cleanup = result;
    else result?.();
  };

  const webApp = getEitaa();
  if (webApp) task(webApp);
  else {
    queue.add(task);
    if (!isDraining) drain();
  }

  return () => {
    if (!isActive) return;
    isActive = false;
    queue.delete(task);
    cleanup?.();
    cleanup = undefined;
  };
}
