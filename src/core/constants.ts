/**
 * Official Eitaa WebApp SDK URL. Always load it from here; never self-host or bundle it.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/
 */
export const SDK_URL = 'https://developer.eitaa.com/eitaa-web-app.js';

/** Origin only (scheme + host) — what preconnect actually needs. */
export const SDK_ORIGIN = /* @__PURE__ */ new URL(SDK_URL).origin;

/**
 * Calls to the Eitaayar app API. Server only: they carry your token.
 */
export const EITAA_YAR_API = /* @__PURE__ */ 'https://eitaayar.ir/api/app';

/**
 * Eitaayar panel (bot) API base — the token goes in the URL path:
 * `${EITAA_YAR_BOT_API}/${token}/${method}`. Server only.
 * @see https://eitaayar.ir/assets/download/API_eitaayar.ir.pdf
 */
export const EITAA_YAR_BOT_API = /* @__PURE__ */ 'https://eitaayar.ir/api';

/** Origin only (scheme + host) — what preconnect actually needs. */
export const EITAA_YAR_ORIGIN = /* @__PURE__ */ new URL(EITAA_YAR_BOT_API).origin;
