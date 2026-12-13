import { EITAA_YAR_BOT_API } from '../core/constants.js';

/**
 * Optional settings shared by the Eitaayar send methods. Wire keys follow the
 * official PDF — note that `viewCountForDelete` stays camelCase on the wire.
 * @see https://eitaayar.ir/assets/download/API_eitaayar.ir.pdf
 */
export interface EitaayarSendOptions {
  /** Panel-only title, used for search and the message list in the Eitaayar panel. */
  title?: string;
  /** Deliver silently, without a notification for users. */
  disableNotification?: boolean;
  /** Id of the message this one replies to. */
  replyToMessageId?: number;
  /** Scheduled send time as a Unix timestamp in seconds (UTC). */
  date?: number;
  /** Pin the message in the channel/group after sending. */
  pin?: boolean;
  /** Auto-delete the message once it reaches this many views. */
  viewCountForDelete?: number;
}

export interface SendEitaayarMessageParams extends EitaayarSendOptions {
  /** Eitaayar panel token (from eitaayar.ir). */
  token: string;
  /** Channel/group id from the panel, or the channel username without `@`. */
  chatId: number | string;
  /** Message text. */
  text: string;
  /** @default 10000 */
  timeoutMs?: number;
}

export interface SendEitaayarFileParams extends EitaayarSendOptions {
  /** Eitaayar panel token (from eitaayar.ir). */
  token: string;
  /** Channel/group id from the panel, or the channel username without `@`. */
  chatId: number | string;
  /** File bytes (`File` is a `Blob` too). Any media or document type. */
  file: Blob;
  /**
   * Upload file name. Defaults to `file.name` when present, otherwise `'file'`.
   * Name GIFs `*.gif` and stickers `*.webp` so Eitaa renders them correctly.
   */
  fileName?: string;
  /** Caption shown with the file (the `text` of `sendMessage`). */
  caption?: string;
  /** @default 30000 */
  timeoutMs?: number;
}

type Fields = Record<string, string | number>;

/** Shared optional parameters mapped to wire keys; `undefined`/off flags are dropped. */
function commonFields({
  title,
  disableNotification,
  replyToMessageId,
  date,
  pin,
  viewCountForDelete,
}: EitaayarSendOptions): Fields {
  const fields: Fields = {};
  if (title !== undefined) fields.title = title;
  if (disableNotification) fields.disable_notification = 1;
  if (replyToMessageId !== undefined) fields.reply_to_message_id = replyToMessageId;
  if (date !== undefined) fields.date = date;
  if (pin) fields.pin = 1;
  if (viewCountForDelete !== undefined) fields.viewCountForDelete = viewCountForDelete;
  return fields;
}

/** `true` only for HTTP 2xx with `{ ok: true }` — same contract as `api.ts`. */
async function toOk(response: Response): Promise<boolean> {
  if (!response.ok) return false;
  const data: unknown = await response.json().catch(() => null);
  return typeof data === 'object' && data !== null && 'ok' in data && data.ok === true;
}

/**
 * Sends a text message to a channel/group via the Eitaayar panel API
 * (`/api/TOKEN/sendMessage`). Unlike `sendEitaaMessage`, this uses your panel
 * token and targets channels/groups, not app users. Resolves `false` on API
 * errors; network errors and timeouts reject.
 *
 * @example await sendEitaayarMessage({ token, chatId: 'my_channel', text: 'سلام!', pin: true });
 * @see https://eitaayar.ir/assets/download/API_eitaayar.ir.pdf
 */
export const sendEitaayarMessage = ({
  token,
  chatId,
  text,
  timeoutMs = 10_000,
  ...options
}: SendEitaayarMessageParams): Promise<boolean> =>
  fetch(`${EITAA_YAR_BOT_API}/${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, ...commonFields(options) }),
    signal: AbortSignal.timeout(timeoutMs),
  }).then(toOk);

/**
 * Sends a file (photo, video, audio, document, GIF, sticker…) to a channel/group
 * via the Eitaayar panel API (`/api/TOKEN/sendFile`) as `multipart/form-data`.
 * Resolves `false` on API errors; network errors and timeouts reject.
 *
 * @example await sendEitaayarFile({ token, chatId: 1404, file: new Blob([bytes]), fileName: 'photo.jpg' });
 * @see https://eitaayar.ir/assets/download/API_eitaayar.ir.pdf
 */
export const sendEitaayarFile = ({
  token,
  chatId,
  file,
  fileName,
  caption,
  timeoutMs = 30_000,
  ...options
}: SendEitaayarFileParams): Promise<boolean> => {
  const form = new FormData();
  form.append('chat_id', String(chatId));
  if (caption !== undefined) form.append('caption', caption);
  for (const [key, value] of Object.entries(commonFields(options))) form.append(key, String(value));
  // Append the file last; let fetch set the multipart boundary itself.
  // `'name' in file` avoids relying on the `File` global (Node 20+ only).
  form.append('file', file, fileName ?? ('name' in file && typeof file.name === 'string' ? file.name : 'file'));
  return fetch(`${EITAA_YAR_BOT_API}/${token}/sendFile`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(timeoutMs),
  }).then(toOk);
};
