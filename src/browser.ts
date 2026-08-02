'use client';

import { createBrowserClient as createSsrBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { COOKIE_OPTIONS } from './cookie-options';
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from './env';

// One browser client per schema. The default (no schema) client is what almost
// every component wants; a game that keeps its tables in a Postgres schema of
// its own (e.g. 'cloudarch') passes that name so `.from('x')` resolves inside it.
// Schema-parametrised clients don't unify with the default `"public"` generic,
// so the public surface uses the schema-agnostic form.
type AnyClient = SupabaseClient<any, any, any>;

const cache = new Map<string, AnyClient>();

/**
 * Browser Supabase client, pre-wired with the shared cookie contract.
 *
 * Returns `null` when the backend isn't configured so callers can no-op instead
 * of crashing. Pass `schema` to default this client's queries to that Postgres
 * schema; shared tables are still reachable via `.schema('public').from(...)`.
 */
export function createBrowserClient(schema?: string): AnyClient | null {
  if (!hasSupabase()) return null;
  const key = schema ?? '';
  let client = cache.get(key);
  if (!client) {
    client = createSsrBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookieOptions: COOKIE_OPTIONS,
      ...(schema ? { db: { schema } } : {}),
    });
    cache.set(key, client);
  }
  return client;
}
