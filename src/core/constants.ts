/**
 * Official Eitaa WebApp SDK endpoint.
 * @remarks Must be loaded from this exact URL — never self-host (per official docs).
 */
export const SDK_URL = 'https://developer.eitaa.com/eitaa-web-app.js';

/** Origin used for the preconnect resource hint. */
export const SDK_ORIGIN = 'https://developer.eitaa.com';

/** DOM id of the injected SDK script (used for deduplication). */
export const SDK_ID = 'eitaa-sdk';
