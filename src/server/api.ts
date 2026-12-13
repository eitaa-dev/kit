import { EITAA_YAR_API } from "../core/constants.js";

async function post(path: string, body: object, timeoutMs: number): Promise<boolean> {
  const response = await fetch(`${EITAA_YAR_API}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) return false;
  const data: unknown = await response.json().catch(() => null);
  return typeof data === 'object' && data !== null && 'ok' in data && data.ok === true;
}

export interface VerifyEitaaHashParams {
  token: string;
  hash: string;
  /** End-user IP. */
  ip: string;
  /** @default 10000 */
  timeoutMs?: number;
}

/**
 * Optional online check (single use, shortly after creation, rate limited). Local
 * validation with `validateEitaaInitData` remains the primary check.
 * Network errors and timeouts reject.
 */
export const verifyEitaaHash = ({
  token,
  hash,
  ip,
  timeoutMs = 10_000,
}: VerifyEitaaHashParams): Promise<boolean> => post('verify', { token, hash, ip }, timeoutMs);

export interface SendEitaaMessageParams {
  token: string;
  chatId: number | string;
  text: string;
  /** @default 10000 */
  timeoutMs?: number;
}

/**
 * Sends a message to a user who granted write access. Network errors and timeouts reject.
 */
export const sendEitaaMessage = ({
  token,
  chatId,
  text,
  timeoutMs = 10_000,
}: SendEitaaMessageParams): Promise<boolean> =>
  post('sendMessage', { token, chat_id: chatId, text }, timeoutMs);
