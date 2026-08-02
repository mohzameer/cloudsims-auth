import { cookies } from 'next/headers';
import { createServerClient as createSsrServerClient, type CookieOptions } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { COOKIE_OPTIONS } from './cookie-options';
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from './env';

// Schema-parametrised clients don't unify with the default `"public"` generic.
type AnyClient = SupabaseClient<any, any, any>;

/**
 * Cookie-bound server client for Server Components, route handlers and server
 * actions. Establishes WHO is asking from the session cookie (never from a
 * request body), and is subject to RLS so it cannot read answer keys by mistake.
 *
 * Pass `schema` to default queries to a game's own Postgres schema; shared
 * tables use `.schema('public').from(...)`. Returns `null` when unconfigured.
 */
export async function createServerClient(schema?: string): Promise<AnyClient | null> {
  if (!hasSupabase()) return null;
  const cookieStore = await cookies();

  return createSsrServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookieOptions: COOKIE_OPTIONS,
    ...(schema ? { db: { schema } } : {}),
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet: { name: string; value: string; options: CookieOptions }[]) => {
        try {
          for (const { name, value, options } of toSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component render, where cookies are read-only.
          // The rotated token is re-issued by `updateSession` in middleware on
          // the next request, so dropping it here is safe.
        }
      },
    },
  });
}
