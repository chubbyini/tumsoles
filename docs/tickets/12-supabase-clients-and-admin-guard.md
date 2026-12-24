# 12: Supabase Clients & Admin Route Guard

**What to build:** Create the browser and server Supabase clients (using `await cookies()`), `isSupabaseConfigured()`, `getCurrentAdmin()` checking `admin_users` membership, and the Next.js route guard (`src/proxy.ts` or `src/middleware.ts` matching the installed Next.js version) protecting `/admin/*` except `/admin/login`.

**Blocked by:** 10-supabase-schema-and-rls

**Status:** done (commit `65bb4ad`, Manual Test Milestone verified: `npm run build` & `supabase-auth.test.ts` 12/12 passed, `/admin` guard verified)

**Files:**
- Create: `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/auth.ts`, `src/proxy.ts` (or `src/middleware.ts`)

**Interfaces:**
- Produces:
  - `isSupabaseConfigured(): boolean`
  - `createBrowserSupabaseClient()`
  - `createServerSupabaseClient()`
  - `getCurrentAdmin(): Promise<{ id: string; email: string } | null>`

**Acceptance Criteria:**
- [ ] Server client uses `await cookies()` per Next.js 15/16 async API rules.
- [ ] `getCurrentAdmin()` checks `supabase.auth.getUser()` AND `public.admin_users` membership.
- [ ] Route guard redirects unauthenticated `/admin/*` requests (except `/admin/login`) to `/admin/login`, and safely allows `/admin/login` when Supabase env vars are unset.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Run `npm run build` and verify `/admin` redirects to `/admin/login` without throwing when Supabase env vars are absent.
