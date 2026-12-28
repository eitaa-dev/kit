import { camelize } from '../core/case.js';
import type { WebAppInitData, WebAppUser } from '../core/types.js';

export interface ValidateInitDataOptions {
  /** Maximum age of `auth_date`. Pass `Infinity` to disable. @default 3600 */
  maxAgeSeconds?: number;
  /**
   * Opt into Bun's native `CryptoHasher` for HMAC (synchronous, BoringSSL-backed,
   * faster than Web Crypto for small payloads). Used only when running on Bun;
   * on Node.js, edge and browsers it is ignored and Web Crypto is used instead,
   * so enabling it never throws. @default false
   */
  useBun?: boolean;
}

const encoder = new TextEncoder();
const CLOCK_SKEW_SECONDS = 60;
/** Real launch data is far smaller; bounds the parsing and hashing cost of hostile input. */
const MAX_INIT_DATA_LENGTH = 8192;
const HMAC = { name: 'HMAC', hash: 'SHA-256' } as const;

const importKey = (key: BufferSource, usage: 'sign' | 'verify') =>
  crypto.subtle.importKey('raw', key, HMAC, false, [usage]);

/** Minimal structural type of Bun's native hasher — no `bun` import or `@types/bun` needed. */
interface BunHasher {
  update(data: string | Uint8Array): BunHasher;
  digest(): Uint8Array;
}
type BunHasherCtor = new (algorithm: 'sha256', key?: string | Uint8Array) => BunHasher;

/** Feature-detects `Bun.CryptoHasher` at call time (works with patched globals too). */
function bunHasher(): BunHasherCtor | undefined {
  const Ctor = (globalThis as { Bun?: { CryptoHasher?: BunHasherCtor } }).Bun?.CryptoHasher;
  return typeof Ctor === 'function' ? Ctor : undefined;
}

/** Decodes the validated 64-char lowercase hex hash into 32 bytes. */
function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from({ length: 32 }, (_, i) =>
    Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16),
  );
}

/** Constant-time equality for fixed-length MACs (length is public: 32 bytes). */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

// Deriving the Web Crypto key costs three operations; do it once per token.
let cachedToken: string | undefined;
let cachedKey: Promise<CryptoKey> | undefined;

async function deriveKey(token: string): Promise<CryptoKey> {
  const seed = await importKey(encoder.encode('WebAppData'), 'sign');
  return importKey(await crypto.subtle.sign('HMAC', seed, encoder.encode(token)), 'verify');
}

function verifyKey(token: string): Promise<CryptoKey> {
  if (!cachedKey || token !== cachedToken) {
    cachedToken = token;
    const key = deriveKey(token);
    cachedKey = key;
    // Never cache a failure.
    key.catch(() => {
      if (cachedKey === key) cachedKey = undefined;
    });
  }
  return cachedKey;
}

/** HMAC-SHA256 verification: Bun native fast path, else Web Crypto. */
async function verifySignature(
  token: string,
  checkString: string,
  hash: string,
  useBun: boolean,
): Promise<boolean> {
  if (useBun) {
    const Hasher = bunHasher();
    if (Hasher) {
      try {
        // A keyed CryptoHasher is single-use after digest(), so build a fresh one per HMAC.
        const secret = new Hasher('sha256', 'WebAppData').update(token).digest();
        const expected = new Hasher('sha256', secret).update(checkString).digest();
        return timingSafeEqual(expected, hexToBytes(hash));
      } catch {
        // e.g. a stale BoringSSL error queue left by a failed WebCrypto call (Bun bug).
      }
    }
  }
  // `verify` compares in constant time.
  return crypto.subtle.verify(
    'HMAC',
    await verifyKey(token),
    hexToBytes(hash),
    encoder.encode(checkString),
  );
}

function parseUser(json: string | null): WebAppUser | undefined {
  if (!json) return undefined;
  try {
    const value: unknown = JSON.parse(json);
    if (typeof value !== 'object' || !value || !('id' in value)) return undefined;
    return typeof value.id === 'number' ? (camelize(value) as unknown as WebAppUser) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Verifies the signature and freshness of `initData` and returns it parsed, with
 * camelCase keys. Returns `null` for anything invalid. Runs on Web Crypto
 * (Node 20+, Bun, edge runtimes), or on Bun's native `CryptoHasher` with
 * `{ useBun: true }`; server only, because it needs your token.
 *
 * Authentication is not authorization: check permissions for `user.id` separately.
 *
 * @example const data = await validateEitaaInitData(initData, process.env.EITAA_TOKEN ?? '');
 * @example const data = await validateEitaaInitData(initData, token, { useBun: true });
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/init-data
 * @see https://github.com/eitaa/initdata-validation-examples
 */
export async function validateEitaaInitData(
  initData: string,
  token: string,
  { maxAgeSeconds = 3600, useBun = false }: ValidateInitDataOptions = {},
): Promise<WebAppInitData | null> {
  if (typeof maxAgeSeconds !== 'number' || Number.isNaN(maxAgeSeconds) || maxAgeSeconds < 0) {
    throw new TypeError(
      '[eitaa] maxAgeSeconds must be a non-negative number (or Infinity to disable the freshness check).',
    );
  }

  // Request bodies are untyped: anything but a bounded string is simply invalid.
  if (typeof initData !== 'string' || !initData || initData.length > MAX_INIT_DATA_LENGTH) {
    return null;
  }
  if (!token) return null;

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/.test(hash)) return null;
  params.delete('hash');

  const checkString = [...params]
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join('\n');

  if (!(await verifySignature(token, checkString, hash, useBun))) return null;

  const authDate = Number(params.get('auth_date'));
  const age = Date.now() / 1000 - authDate;
  if (!authDate || age < -CLOCK_SKEW_SECONDS || age > maxAgeSeconds) return null;

  const { user, ...rest } = Object.fromEntries(params);
  return {
    ...(camelize(rest) as unknown as Omit<WebAppInitData, 'user' | 'authDate' | 'hash'>),
    user: parseUser(user ?? null),
    authDate,
    hash,
  };
}
