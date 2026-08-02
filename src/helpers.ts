import type { User } from '@supabase/supabase-js';
import { createServerClient } from './server';

/** The catalogue is the identity hub — every game redirects here to sign in.
 *  Games override with NEXT_PUBLIC_CATALOGUE_URL for local/staging hubs. */
const CATALOGUE_URL = process.env['NEXT_PUBLIC_CATALOGUE_URL'] ?? 'https://cloudsims.online';

/**
 * The verified current user (or null). Uses `auth.getUser()`, which validates
 * the token against the auth server — never `getSession()`, which only decodes
 * the cookie and can be spoofed. Safe to call in Server Components / handlers.
 */
export async function getUser(): Promise<User | null> {
  const supabase = await createServerClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/**
 * Build the catalogue sign-in URL, carrying a post-login destination.
 * A game calls `redirect(loginUrl(currentUrl))`; after the user signs in on the
 * catalogue, the parent-domain cookie is already set and they land back authed.
 */
export function loginUrl(returnTo: string): string {
  const url = new URL('/login', CATALOGUE_URL);
  url.searchParams.set('next', returnTo);
  return url.toString();
}

/**
 * Guard a post-auth redirect target against open-redirects. Post-login
 * destinations legitimately include absolute URLs to game subdomains, so we
 * allow more than same-origin paths:
 *   - relative paths that start with a single '/' (not '//'), or
 *   - absolute URLs whose host is `cloudsims.online` or a `*.cloudsims.online`
 *     subdomain (plus `localhost` / `*.localhost` for local dev).
 * Anything else falls back to `fallback` (default '/').
 */
export function safeReturnTo(next: string | null | undefined, fallback = '/'): string {
  if (!next) return fallback;

  // Relative path — allow '/foo' but reject protocol-relative '//evil.com'.
  if (next.startsWith('/') && !next.startsWith('//')) return next;

  let host: string;
  try {
    host = new URL(next).hostname.toLowerCase();
  } catch {
    return fallback;
  }

  const allowed =
    host === 'cloudsims.online' ||
    host.endsWith('.cloudsims.online') ||
    host === 'localhost' ||
    host.endsWith('.localhost');

  return allowed ? next : fallback;
}
