import { EITAA_YAR_ORIGIN } from '../core/constants.js';

export interface PreconnectEitaayarOptions {
  /** Skip re-warming if the last successful warm-up is younger than this (ms). @default 30000 */
  ttlMs?: number;
  /** Timeout of the Node/edge warm-up request (ms). @default 5000 */
  timeoutMs?: number;
}

/**
 * Bun adds a static `fetch.preconnect` (DNS + TCP + TLS, no HTTP request).
 * It is not part of the Fetch standard, so we feature-detect it at call time.
 * @see https://bun.com/reference/globals/fetch/preconnect
 */
type BunFetch = typeof fetch & { preconnect?: (url: string | URL) => void };

let inflight: Promise<boolean> | undefined;
let warmedAt = 0;

async function warm(timeoutMs: number): Promise<boolean> {
  // Bun: native, HTTP-less preconnect. Called as a method to preserve the receiver.
  const f = fetch as BunFetch;
  if (typeof f.preconnect === 'function') {
    try {
      f.preconnect(EITAA_YAR_ORIGIN);
      return true;
    } catch {
      // Fall through to the portable warm-up below.
    }
  }

  // Node.js / edge: no `fetch.preconnect` exists. The only warm-up that the
  // fetch-based send methods will actually reuse is a request through the SAME
  // global fetch (undici on Node), so the socket lands in its keep-alive pool.
  // (node:https / node:tls would warm a different pool that fetch never uses.)
  // Any HTTP status — even 404/405 — proves DNS + TCP + TLS are done.
  try {
    await fetch(`${EITAA_YAR_ORIGIN}/`, {
      method: 'HEAD',
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Warms up the connection to eitaayar.ir so the first `sendEitaa*` call skips
 * DNS + TCP + TLS:
 * - **Bun** → native `fetch.preconnect` (no HTTP request at all).
 * - **Node.js / edge** → a tiny `HEAD` through the same global fetch, leaving the
 *   socket in the runtime's keep-alive pool for the real call to reuse.
 *
 * Never rejects; resolves `false` if warming failed. Concurrent calls are
 * deduplicated and successful warm-ups are throttled by `ttlMs`.
 *
 * Call it at startup (Next.js `instrumentation.ts`, module scope of a route
 * handler, or before `Bun.serve`) — preconnecting immediately before a request
 * gains nothing; the win comes from the head start.
 *
 * @example void preconnectEitaayar(); // fire-and-forget at boot
 * @see https://bun.com/reference/globals/fetch/preconnect
 */
export function preconnectEitaayar({
  ttlMs = 30_000,
  timeoutMs = 5_000,
}: PreconnectEitaayarOptions = {}): Promise<boolean> {
  if (inflight) return inflight;
  if (Date.now() - warmedAt < ttlMs) return Promise.resolve(true);
  inflight = warm(timeoutMs)
    .then((ok) => {
      if (ok) warmedAt = Date.now();
      return ok;
    })
    .finally(() => {
      inflight = undefined;
    });
  return inflight;
}
