import { EITAA_YAR_ORIGIN } from '../core/constants.js';

export interface PreconnectEitaayarOptions {
  /** Skip re-warming if the last successful warm-up is younger than this (ms). @default 30000 */
  ttlMs?: number;
  /** Timeout of the Node/edge warm-up request (ms). @default 5000 */
  timeoutMs?: number;
}

/**
 * Bun adds a static `fetch.preconnect` (DNS + TCP + TLS, no HTTP request).
 * @see https://bun.com/reference/globals/fetch/preconnect
 */
type BunFetch = typeof fetch & { preconnect?: (url: string) => void };

let inflight: Promise<boolean> | undefined;
let warmedAt = 0;

async function warm(timeoutMs: number): Promise<boolean> {
  try {
    const bunFetch = fetch as BunFetch;
    if (bunFetch.preconnect) {
      bunFetch.preconnect(EITAA_YAR_ORIGIN);
    } else {
      // A HEAD through the same global fetch leaves the socket in its keep-alive pool.
      await fetch(EITAA_YAR_ORIGIN, {
        method: 'HEAD',
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
      });
    }
    warmedAt = Date.now();
    return true;
  } catch {
    return false;
  }
}

/**
 * Warms up the connection to eitaayar.ir. Never rejects; concurrent calls share one
 * warm-up. Call it at startup (e.g. Next.js `instrumentation.ts`): preconnecting right
 * before a request gains nothing, and idle sockets are closed by the runtime after a
 * while.
 *
 * @example void preconnectEitaayar();
 */
export function preconnectEitaayar({
  ttlMs = 30_000,
  timeoutMs = 5_000,
}: PreconnectEitaayarOptions = {}): Promise<boolean> {
  if (inflight) return inflight;
  if (Date.now() - warmedAt < ttlMs) return Promise.resolve(true);
  inflight = warm(timeoutMs).finally(() => {
    inflight = undefined;
  });
  return inflight;
}
