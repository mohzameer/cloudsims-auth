import type { User } from '@supabase/supabase-js';
import { createServerClient } from './server';

/**
 * The verified current user (or null). Uses `auth.getUser()`, which validates
 * the token against the auth server — never `getSession()`, which only decodes
 * the cookie and can be spoofed. Safe to call in Server Components / handlers.
 *
 * Pure URL helpers (`loginUrl`, `safeReturnTo`) live in `./urls` so they stay
 * usable from client components without dragging `next/headers` into the bundle.
 */
export async function getUser(): Promise<User | null> {
  const supabase = await createServerClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}
