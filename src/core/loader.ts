import type { EitaaWebApp } from '@eitaa/webapp-types';
import { SDK_ID, SDK_ORIGIN, SDK_URL } from './constants.js';
import { getEitaa } from './env.js';

/** Options for {@link loadEitaaScript}. */
export interface LoadOptions {
  /**
   * CORS mode for the script and its matching preconnect hint.
   * @default 'anonymous'
   * @remarks As of Dec 2026 the official endpoint sends no `Access-Control-Allow-Origin`
   * header, so `'anonymous'` may cause browsers to block the script. Override only if needed.
   */
  crossOrigin?: 'anonymous' | 'use-credentials';
  /** CSP nonce, if your app enforces one. */
  nonce?: string;
}

/** Options for {@link initEitaa}. */
export interface InitOptions extends LoadOptions {
  /** Expand to full height once loaded. @default true */
  expand?: boolean;
  /** Call `ready()` once loaded. @default false — call it when your essential UI is ready. */
  ready?: boolean;
}

let pending: Promise<EitaaWebApp> | null = null;

/**
 * Idempotent, deduplicated SDK loader (single shared promise).
 * - Reuses an existing `<script id="eitaa-sdk">` (e.g. a static tag in `index.html`).
 * - Injects a matching `<link rel="preconnect">` to warm DNS + TCP + TLS early.
 * - Safe under StrictMode double-renders, multiple callers, and remounts.
 */
export function loadEitaaScript(options: LoadOptions = {}): Promise<EitaaWebApp> {
  const loaded = getEitaa();
  if (loaded) return Promise.resolve(loaded);
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('[eitaa] loadEitaaScript() must run in the browser.'));
  }
  if (pending) return pending;

  const crossOrigin = options.crossOrigin ?? 'anonymous';

  pending = new Promise<EitaaWebApp>((resolve, reject) => {
    // Warm the connection; credentials mode must match the script fetch to be reused.
    if (!document.querySelector(`link[rel="preconnect"][href="${SDK_ORIGIN}"]`)) {
      const hint = document.createElement('link');
      hint.rel = 'preconnect';
      hint.href = SDK_ORIGIN;
      hint.crossOrigin = crossOrigin;
      document.head.appendChild(hint);
    }

    const fail = (message: string): void => {
      pending = null;
      reject(new Error(message));
    };
    const done = (): void => {
      const eitaa = getEitaa();
      if (eitaa) resolve(eitaa);
      else fail('[eitaa] Script loaded but window.Eitaa.WebApp is missing.');
    };

    const existing = document.getElementById(SDK_ID) as HTMLScriptElement | null;
    if (existing) {
      // A static tag exists but hasn't executed yet — just attach listeners.
      existing.addEventListener('load', done, { once: true });
      existing.addEventListener(
        'error',
        () => fail('[eitaa] Failed to load the SDK script.'),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.id = SDK_ID;
    script.src = SDK_URL;
    script.async = true; // never block parsing; all SDK usage is gated by this promise
    script.crossOrigin = crossOrigin;
    if (options.nonce) script.nonce = options.nonce;
    script.addEventListener('load', done, { once: true });
    script.addEventListener('error', () => {
      script.remove();
      fail('[eitaa] Failed to load the SDK script.');
    }, { once: true });
    document.head.appendChild(script);
  });

  return pending;
}

/**
 * One-call bootstrap: load (+ preconnect) → expand → optional `ready()`.
 * @example await initEitaa({ ready: true });
 */
export async function initEitaa(options: InitOptions = {}): Promise<EitaaWebApp> {
  const eitaa = await loadEitaaScript(options);
  if (options.expand !== false) eitaa.expand();
  if (options.ready) eitaa.ready();
  return eitaa;
}
