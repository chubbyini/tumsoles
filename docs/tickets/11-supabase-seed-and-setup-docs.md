# 11: Supabase Seed SQL & Setup Docs

**What to build:** Create `supabase/seed.sql` (default `Tumssoles` store settings, 6 warm-leather Colours, and 6 sample Slippers across Male/Female/Unisex), `.env.example`, and a clear `README.md` covering local run, Supabase migration, first admin UUID setup, and Vercel deployment.

**Blocked by:** 10-supabase-schema-and-rls

**Status:** done (commit `bda7e39`, Manual Test Milestone verified: `.env.example` secret-free, `seed.sql` & `README.md` complete)

**Files:**
- Create: `supabase/seed.sql`, `.env.example`, `README.md`

**Interfaces:**
- Consumes: `supabase/migrations/20261223000001_initial_schema.sql`.
- Produces: Reproducible seed data + environment template (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`) + deployment documentation.

**Acceptance Criteria:**
- [ ] `supabase/seed.sql` seeds singleton `store_settings`, 6 canonical `colours`, and 6 `slippers` with sizes and colour links.
- [ ] `.env.example` contains placeholder keys only (never `service_role` in `NEXT_PUBLIC_*`).
- [ ] `README.md` documents local dev, Supabase CLI/Dashboard migration, `admin_users` insert, and Vercel env vars.

**Manual Test Milestone:**
- Inspect `.env.example` (zero secrets) and walk through `README.md` setup steps to confirm nothing is missing for a fresh Supabase + Vercel deploy.
