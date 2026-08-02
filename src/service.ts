import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_URL } from './env';

// Schema-parametrised clients don't unify with the default `"public"` generic.
type AnyClient = SupabaseClient<any, any, any>;

/**
 * The service-role client. Bypasses RLS — use it only in trusted server code.
 *
 * `import 'server-only'` turns a client-side import of this module into a BUILD
 * failure, not a runtime warning. The key is read from `SUPABASE_SERVICE_ROLE_KEY`,
 * deliberately WITHOUT a `NEXT_PUBLIC_` prefix — that prefix is what inlines a
 * value into the browser bundle, so prefixing this one would hand every player
 * the ability to read every answer key.
 *
 * Pass `schema` so gameplay reads (e.g. scoring against `cloudarch.challenges`)
 * default to the right schema.
 */
const cache = new Map<string, AnyClient>();

export function createServiceClient(schema?: string): AnyClient {
  const cacheKey = schema ?? '';
  const existing = cache.get(cacheKey);
  if (existing) return existing;

  const key = process.env['SUPABASE_SERVICE_ROLE_KEY'];
  if (!SUPABASE_URL || !key) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.example to .env.local.',
    );
  }

  const client = createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(schema ? { db: { schema } } : {}),
  });
  cache.set(cacheKey, client);
  return client;
}
