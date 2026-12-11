import type { WebAppInitData, WebAppUser } from '@eitaa/webapp-types';

const encoder = new TextEncoder();

/**
 * HMAC-SHA256 → raw bytes. Key may be a string or raw bytes. Uses the global Web Crypto API.
 * @remarks `Uint8Array<ArrayBuffer>` (not the default `ArrayBufferLike`) is required because
 * the DOM `BufferSource` only accepts ArrayBuffer-backed views since TS 5.7.
 */
async function hmacSha256(
  key: string | Uint8Array<ArrayBuffer>,
  data: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const keyBytes = typeof key === 'string' ? encoder.encode(key) : key;
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(data));
  return new Uint8Array(signature);
}

/** Lowercase hex encoding. */
function toHex(bytes: Uint8Array): string {
  let hex = '';
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0');
  return hex;
}

/** Constant-time comparison to avoid timing attacks on the hash. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Parses the raw `initData` query string into a typed `WebAppInitData` object.
 * @remarks Parsing does NOT imply trust — always run {@link validateEitaaInitData} first.
 */
export function parseEitaaInitData(initData: string): WebAppInitData {
  const params = new URLSearchParams(initData);
  const rawUser = params.get('user');
  let user: WebAppUser | undefined;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser) as WebAppUser;
    } catch {
      user = undefined;
    }
  }
  return {
    query_id: params.get('query_id') ?? undefined,
    user,
    chat_type: (params.get('chat_type') ?? undefined) as WebAppInitData['chat_type'],
    chat_instance: params.get('chat_instance') ?? undefined,
    start_param: params.get('start_param') ?? undefined,
    auth_date: Number(params.get('auth_date') ?? 0),
    device_id: params.get('device_id') ?? '',
    hash: params.get('hash') ?? '',
  };
}

/** Options for {@link validateEitaaInitData} / {@link authenticateEitaa}. */
export interface ValidateEitaaInitDataOptions {
  /** Reject initData older than this many seconds (via `auth_date`). Strongly recommended. */
  maxAgeSeconds?: number;
}

/**
 * Validates `initData` on the SERVER using the official Eitaa algorithm:
 * 1. parse pairs, extract `hash`  2. sort `key=value`  3. join with `\n`
 * 4. `secret = HMAC-SHA256("WebAppData", botToken)`
 * 5. `HMAC-SHA256(secret, dataCheckString)` → hex  6. constant-time compare
 *
 * Zero dependencies (global Web Crypto). Runs on Node 18+, Edge, Bun, Deno, Next Route Handlers.
 * @returns `true` only if the signature matches (and `auth_date` is fresh when `maxAgeSeconds` is set).
 */
export async function validateEitaaInitData(
  initData: string,
  botToken: string,
  options: ValidateEitaaInitDataOptions = {},
): Promise<boolean> {
  if (!initData || !botToken) return false;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return false;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join('\n');

  const secret = await hmacSha256('WebAppData', botToken);
  const signature = await hmacSha256(secret, dataCheckString);
  if (!timingSafeEqual(toHex(signature), hash)) return false;

  if (options.maxAgeSeconds !== undefined) {
    const authDate = Number(params.get('auth_date') ?? 0);
    if (!authDate || Date.now() / 1000 - authDate > options.maxAgeSeconds) return false;
  }
  return true;
}

/**
 * Validate + parse in one call.
 * @returns The trusted `WebAppInitData`, or `null` if validation fails.
 * @example const data = await authenticateEitaa(initData, process.env.EITAA_BOT_TOKEN!, { maxAgeSeconds: 3600 });
 */
export async function authenticateEitaa(
  initData: string,
  botToken: string,
  options: ValidateEitaaInitDataOptions = {},
): Promise<WebAppInitData | null> {
  const valid = await validateEitaaInitData(initData, botToken, options);
  return valid ? parseEitaaInitData(initData) : null;
}
