/**
 * cloudsims-auth — the shared Supabase auth contract for the CloudSims platform.
 *
 * This package owns ONE thing: the session-cookie contract that keeps
 * single-sign-on byte-identical across every game repo. It is deliberately tiny
 * and game-agnostic. All secrets come from environment variables at runtime, so
 * this source is safe to keep in a public repo — the security model rests on
 * env secrets + RLS + server-only answer keys, never on this code being secret.
 *
 * Note: `service.ts` is intentionally NOT re-exported here — it imports
 * `server-only`, so pulling it through the barrel would poison client bundles.
 * Import it from the dedicated subpath instead:
 *   `import { createServiceClient } from 'cloudsims-auth/service'`.
 */
export { COOKIE_OPTIONS } from './cookie-options';
export { SUPABASE_URL, SUPABASE_ANON_KEY, hasSupabase } from './env';
export { createBrowserClient } from './browser';
export { createServerClient } from './server';
export { updateSession } from './middleware';
export { getUser } from './helpers';
export { loginUrl, safeReturnTo } from './urls';
