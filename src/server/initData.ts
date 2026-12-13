import { camelize } from '../core/case.js';
import type { WebAppInitData, WebAppUser } from '../core/types.js';

export interface ValidateInitDataOptions {
  /** Maximum age of `auth_date`. Pass `Infinity` to disable. @default 3600 */
  maxAgeSeconds?: number;
}

const encoder = new TextEncoder();
const CLOCK_SKEW_SECONDS = 60;
const HMAC = { name: 'HMAC', hash: 'SHA-256' } as const;

const importKey = (key: BufferSource, usage: 'sign' | 'verify') =>
  crypto.subtle.importKey('raw', key, HMAC, false, [usage]);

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
 * (Node 20+, Bun, edge runtimes); server only, because it needs your token.
 *
 * Authentication is not authorization: check permissions for `user.id` separately.
 *
 * @example const data = await validateEitaaInitData(initData, process.env.EITAA_TOKEN ?? '');
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/init-data
 * @see https://github.com/eitaa/initdata-validation-examples
 */
export async function validateEitaaInitData(
  initData: string,
  token: string,
  { maxAgeSeconds = 3600 }: ValidateInitDataOptions = {},
): Promise<WebAppInitData | null> {
  if (!initData || !token) return null;

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/.test(hash)) return null;
  params.delete('hash');

  const checkString = [...params]
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join('\n');

  const seed = await importKey(encoder.encode('WebAppData'), 'sign');
  const secret = await crypto.subtle.sign('HMAC', seed, encoder.encode(token));
  const signature = Uint8Array.from({ length: 32 }, (_, i) =>
    Number.parseInt(hash.slice(i * 2, i * 2 + 2), 16),
  );
  // `verify` compares in constant time.
  const isValid = await crypto.subtle.verify(
    'HMAC',
    await importKey(secret, 'verify'),
    signature,
    encoder.encode(checkString),
  );
  if (!isValid) return null;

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
