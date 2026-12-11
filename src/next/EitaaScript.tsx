import Script, { type ScriptProps } from 'next/script';
import { preconnect } from 'react-dom';
import { SDK_ID, SDK_ORIGIN, SDK_URL } from '../core/constants.js';

/**
 * Props accepted from the user: every `next/script` prop EXCEPT
 * `src`, `strategy`, `id`, `crossOrigin` (those are fixed by the kit).
 */
export type EitaaScriptProps = Omit<ScriptProps, 'src' | 'strategy' | 'id' | 'crossOrigin'>;

/**
 * App Router SDK initializer — Server-Component-safe (no `'use client'`).
 * Place ONLY in the root layout (`app/layout.tsx`).
 *
 * Fixed output (exactly as specified):
 * ```tsx
 * <Script id="eitaa-sdk" src="https://developer.eitaa.com/eitaa-web-app.js" strategy="beforeInteractive" />
 * ```
 * plus a constant `preconnect(SDK_ORIGIN)` resource hint.
 *
 * `beforeInteractive` injects the script into `<head>` of the initial HTML, fetched
 * and executed before any Next.js code, without blocking hydration; runs once per
 * document load (survives client-side navigation).
 */
export function EitaaScript(props: EitaaScriptProps) {
  preconnect(SDK_ORIGIN);
  return (
    <Script
      {...props}
      id={SDK_ID}
      src={SDK_URL}
      strategy="beforeInteractive"
    />
  );
}
