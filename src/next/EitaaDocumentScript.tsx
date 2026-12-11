import Script, { type ScriptProps } from 'next/script';
import { SDK_ID, SDK_ORIGIN, SDK_URL } from '../core/constants.js';

/** Same user-facing props as the App Router component. */
export type EitaaDocumentScriptProps = Omit<ScriptProps, 'src' | 'strategy' | 'id' | 'crossOrigin'>;

/**
 * Pages Router SDK initializer — place in `pages/_document.tsx`.
 *
 * Uses a declarative `<link rel="preconnect">` (instead of the `preconnect()` API)
 * because the Pages Router document is rendered with the legacy static renderer,
 * where the float API is not guaranteed to emit. The link element is always rendered
 * and honored by the browser, on both React 18 and 19.
 */
export function EitaaDocumentScript(props: EitaaDocumentScriptProps) {
  return (
    <>
      <link rel="preconnect" href={SDK_ORIGIN} />
      <Script
        {...props}
        id={SDK_ID}
        src={SDK_URL}
        strategy="beforeInteractive"
      />
    </>
  );
}
