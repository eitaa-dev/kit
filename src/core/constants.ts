/**
 * Official Eitaa WebApp SDK URL. Always load it from here; never self-host or bundle it.
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/
 */
export const SDK_URL = 'https://developer.eitaa.com/eitaa-web-app.js';


/** Origin only (scheme + host) — what preconnect actually needs. */
export const SDK_ORIGIN = new URL(SDK_URL).origin;

/**
 * Calls to the Eitaayar app API. Server only: they carry your token.
 */
export const EITAA_YAR_API = 'https://eitaayar.ir/api/app';