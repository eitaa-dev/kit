'use client';

import { loadEitaaScript, type LoadOptions } from '../core/loader.js';

/** Props for the plain-React {@link EitaaScript}. */
export interface EitaaScriptProps extends LoadOptions {
  /** Called if the SDK fails to load. */
  onError?: (error: Error) => void;
}

/**
 * Renders nothing. Starts loading the SDK at FIRST RENDER (earlier than effects),
 * idempotent & StrictMode-safe. For plain React apps (Vite/CRA).
 * In Next.js use `@eitaa/webapp-kit/next` instead.
 */
export function EitaaScript({ onError, ...options }: EitaaScriptProps) {
  if (typeof window !== 'undefined') {
    loadEitaaScript(options).catch((error: Error) => onError?.(error));
  }

  return null;
}
