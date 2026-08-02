import type { CookieOptions } from '@supabase/ssr';

/**
 * The single source of truth for the CloudSims session-cookie contract.
 *
 * Every game that wants single-sign-on MUST write its Supabase auth cookie with
 * these exact attributes. One mismatched attribute (a different `domain`, a
 * `sameSite` of `strict`, a missing `secure`) means a user logged in on one game
 * silently appears logged out on another, with no error anywhere — which is
 * exactly why this lives in one shared package instead of being copied per repo.
 *
 * `domain` comes from `NEXT_PUBLIC_COOKIE_DOMAIN`:
 *   - production: `.cloudsims.online` — the leading dot makes every subdomain
 *     (`cloudarchitect.cloudsims.online`, `rtagi.cloudsims.online`, …) send it.
 *   - local dev: leave the env var UNSET so the cookie stays host-scoped; a
 *     parent-domain cookie needs a real parent host (`*.localhost` / `lvh.me`).
 */
const COOKIE_DOMAIN = process.env['NEXT_PUBLIC_COOKIE_DOMAIN'];

export const COOKIE_OPTIONS: CookieOptions = {
  sameSite: 'lax',
  secure: true,
  path: '/',
  // Omit `domain` entirely when unset (local dev) rather than setting it to
  // `undefined` — some consumers compile with `exactOptionalPropertyTypes`.
  ...(COOKIE_DOMAIN ? { domain: COOKIE_DOMAIN } : {}),
};
