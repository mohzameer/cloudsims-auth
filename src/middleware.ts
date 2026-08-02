import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { COOKIE_OPTIONS } from './cookie-options';

/**
 * Refreshes the Supabase auth session cookie on each request so returning users
 * stay signed in across page navigations. This is the ONE place Next.js can
 * rotate the session cookie for Server-Component renders — without it, a
 * long-lived signed-in session silently expires.
 *
 * Rotated cookies are written with the shared `COOKIE_OPTIONS`, so the parent
 * `.cloudsims.online` domain is preserved on every refresh (that is what keeps
 * the session shared across game subdomains). No-ops when Supabase is absent.
 *
 * Wire it up in a game's root `middleware.ts`:
 *   export function middleware(req: NextRequest) { return updateSession(req); }
 *   export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'] };
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const url = process.env['NEXT_PUBLIC_SUPABASE_URL'] ?? '';
  const anon = process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY'] ?? '';
  if (!url || !anon) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookieOptions: COOKIE_OPTIONS,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Triggers the refresh + cookie rotation. Use getUser (verified against the
  // auth server), never getSession (only decodes the cookie).
  await supabase.auth.getUser();
  return response;
}
