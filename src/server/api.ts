import { EITAA_YAR_API } from '../core/constants.js';
import { postOk } from './http.js';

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
}: VerifyEitaaHashParams): Promise<boolean> =>
  postOk(`${EITAA_YAR_API}/verify`, JSON.stringify({ token, hash, ip }), timeoutMs);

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
  postOk(
    `${EITAA_YAR_API}/sendMessage`,
    JSON.stringify({ token, chat_id: chatId, text }),
    timeoutMs,
  );
