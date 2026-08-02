# cloudsims-auth

The shared Supabase **auth contract** for the [CloudSims](https://cloudsims.online) platform — the one
place the session-cookie rules live so single-sign-on stays byte-identical across every game repo
(catalogue, CloudArchitect, rtagi, …).

It is deliberately tiny and game-agnostic. It owns:

- **`COOKIE_OPTIONS`** — the cookie contract (`domain`, `sameSite`, `secure`, `path`). One mismatch = a
  user logged in on one game silently appears logged out on another. Never inline-override it.
- **Client factories** pre-wired with that contract: `createBrowserClient`, `createServerClient`,
  `createServiceClient` — thin wrappers over `@supabase/ssr` / `@supabase/supabase-js`.
- **`updateSession`** — the middleware helper that rotates the session cookie on every request.
- **`getUser` / `loginUrl` / `safeReturnTo`** — verified-user lookup and open-redirect-safe sign-in URLs.

## Why this repo is public and that's fine

There are **no secrets in this code**. Everything sensitive comes from environment variables at runtime:

- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are public by design (they ship in every
  browser bundle already) — data is protected by Row-Level Security, not by hiding the anon key.
- `SUPABASE_SERVICE_ROLE_KEY` is read from a non-`NEXT_PUBLIC_` env var in `service.ts` (which imports
  `server-only`), so it never reaches the client and never appears here.

The platform's security rests on env secrets + RLS + server-only answer keys — not on this glue being
secret. Proprietary game code stays in its own private repos.

## Install (no npm registry needed)

```bash
npm i github:mohzameer/cloudsims-auth
```

This package ships **TypeScript source** (no build step), so each consuming Next.js app must transpile it:

```ts
// next.config.ts
const nextConfig = { transpilePackages: ['cloudsims-auth'] };
export default nextConfig;
```

## Environment variables (identical across every game)

```
NEXT_PUBLIC_SUPABASE_URL=https://pbjgvcegikhjlpmymnxg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<shared project anon key>
SUPABASE_SERVICE_ROLE_KEY=<shared project service role key>   # server-only
NEXT_PUBLIC_COOKIE_DOMAIN=.cloudsims.online                   # leave UNSET in local dev
NEXT_PUBLIC_CATALOGUE_URL=https://cloudsims.online            # where loginUrl() points
```

## Usage

```ts
// Server Component / route handler — default schema
import { createServerClient, getUser } from 'cloudsims-auth';
const supabase = await createServerClient();
const user = await getUser();

// A game with its own Postgres schema
const db = await createServerClient('cloudarch');       // .from('challenges') → cloudarch.challenges
await db.schema('public').from('profiles').select();    // shared tables stay explicit

// Client component
'use client';
import { createBrowserClient } from 'cloudsims-auth';
const supabase = createBrowserClient();

// Service role (server-only) — imported from the dedicated subpath, NOT the barrel
import { createServiceClient } from 'cloudsims-auth/service';
const svc = createServiceClient('cloudarch');           // bypasses RLS

// middleware.ts
import { updateSession } from 'cloudsims-auth';
export function middleware(req: import('next/server').NextRequest) { return updateSession(req); }
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'] };
```

## Contract values (the shared Supabase project)

| Item | Value |
|---|---|
| Project ref | `pbjgvcegikhjlpmymnxg` |
| Cookie name | `sb-pbjgvcegikhjlpmymnxg-auth-token` |
| Cookie domain (prod) | `.cloudsims.online` |
| Cookie attrs | `SameSite=Lax`, `Secure`, `Path=/` |

MIT licensed — generic glue only.
