export {};

// Resolved through the `browser` export condition: importing the server entry from a
// client bundle fails fast instead of silently shipping your bot token to the browser.
throw new Error(
  '[eitaa] @eitaa/webapp-kit/server is server-only and cannot be used in the browser.',
);
