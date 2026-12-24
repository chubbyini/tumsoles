# 23: Admin Login & Mobile CMS Shell

**What to build:** Implement `/admin/login` (email/password login via Supabase Auth, zero public signup, helpful setup banner if Supabase env vars aren't configured), `/admin/layout.tsx`, and the mobile-first `AdminShell` navigation (`Slippers`, `Colours`, `Inquiries`, `Settings`, `View Store`, `Sign Out`).

**Blocked by:** 12-supabase-clients-and-admin-guard

**Status:** done (commit `5014ea4`, Manual Test Milestone verified: `admin-login-shell.test.tsx` & `npm run build` passed)

**Files:**
- Create: `src/app/admin/login/page.tsx`, `src/app/admin/layout.tsx`, `src/components/admin/admin-shell.tsx`

**Interfaces:**
- Consumes: `createBrowserSupabaseClient`, `isSupabaseConfigured`, `getCurrentAdmin`.
- Produces: Protected `/admin/layout.tsx` (redirects unauthenticated/non-allowlisted users to `/admin/login`), `/admin/login`, and `AdminShell`.

**Acceptance Criteria:**
- [ ] `/admin/login` has no signup link and displays clear setup guidance when Supabase env vars are not configured.
- [ ] `AdminShell` fits `360px–430px` mobile screens with horizontal scrollable or compact nav tabs and Sign Out action.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Visit `/admin/login` at `390x844` (or verify build + markup) confirming clean mobile login form, zero signup link, and setup notice when unconfigured.
