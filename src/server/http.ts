/**
 * POSTs to Eitaayar and resolves `true` only for HTTP 2xx with `{ ok: true }`.
 * Network errors and timeouts reject.
 */
export async function postOk(
  url: string,
  body: string | FormData,
  timeoutMs: number,
): Promise<boolean> {
  const signal = AbortSignal.timeout(timeoutMs);
  const response = await fetch(url, {
    method: 'POST',
    // `fetch` sets the multipart boundary for FormData itself.
    headers: typeof body === 'string' ? { 'Content-Type': 'application/json' } : {},
    body,
    // The request carries a token: never replay it to a redirect target.
    redirect: 'manual',
    signal,
  });
  // Always consume the body, so the keep-alive connection can be reused.
  const data: unknown = await response.json().catch((error: unknown) => {
    // A timeout while reading is not an API "no": the message may have been delivered.
    if (signal.aborted) throw error;
    return null;
  });
  return (
    response.ok && typeof data === 'object' && data !== null && 'ok' in data && data.ok === true
  );
}
