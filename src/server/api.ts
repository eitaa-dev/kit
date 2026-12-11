/** Eitaa server-side API base (eitaayar). */
const EITAAYAR_API = 'https://eitaayar.ir/api/app';

/** Params for {@link verifyEitaaHash}. */
export interface VerifyEitaaHashParams {
  /** Your app token. */
  token: string;

  /** The `hash` received from initData. */
  hash: string;

  /** The end-user IP. */
  ip: string;
}

/**
 * Optional online authenticity check against Eitaa servers.
 * @remarks One-time only; valid within **1 minute** of creation; max **20 req/s** per IP.
 * Not mandatory — local HMAC validation ({@link validateEitaaInitData}) is the primary check.
 * @returns `true` only if the server responds `{ ok: true }`.
 */
export async function verifyEitaaHash({
  token,
  hash,
  ip,
}: VerifyEitaaHashParams): Promise<boolean> {
  const response = await fetch(`${EITAAYAR_API}/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, hash, ip }),
  });

  if (!response.ok) return false;
  const data = (await response.json()) as { ok?: boolean };

  return data.ok === true;
}

/** Params for {@link sendEitaaMessage}. */
export interface SendEitaaMessageParams {
  /** Your app token. */
  token: string;

  /** Target user's Eitaa id (`chat_id`). */
  chatId: number | string;

  /** Message text. Markdown styling is supported (`**bold**`, `__italic__`, `` `code` ``, links). */
  text: string;
}

/**
 * Sends a message to a user from your app.
 * @remarks Requires the user's write access (granted via start button / direct link).
 * Consumes one message credit per send. Success = `{ ok: true, result: "success" }`.
 * @returns `true` on success. Network errors propagate (handle with try/catch).
 */
export async function sendEitaaMessage({
  token,
  chatId,
  text,
}: SendEitaaMessageParams): Promise<boolean> {
  const response = await fetch(`${EITAAYAR_API}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, chat_id: chatId, text }),
  });

  if (!response.ok) return false;
  const data = (await response.json()) as { ok?: boolean };

  return data.ok === true;
}
