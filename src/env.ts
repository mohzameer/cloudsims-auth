/**
 * Public Supabase config, shared verbatim across every CloudSims repo.
 *
 * These two values are the SAME in every game because every game points at the
 * one shared Supabase project — that sameness is what makes the session cookie
 * name (`sb-<project-ref>-auth-token`) identical everywhere, which SSO relies on.
 *
 * Both are public by design: the anon key ships in the browser bundle and is
 * gated by Row-Level Security, not by secrecy. The service-role key is read
 * elsewhere (see `service.ts`) from a non-`NEXT_PUBLIC_` env var so it never
 * reaches the client.
 */
export const SUPABASE_URL = process.env['NEXT_PUBLIC_SUPABASE_URL'] ?? '';
export const SUPABASE_ANON_KEY = process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY'] ?? '';

/** Whether the Supabase backend is configured. Lets an app degrade gracefully
 *  (local play only) instead of throwing when the env vars are absent. */
export const hasSupabase = (): boolean => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
