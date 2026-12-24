# 10: Supabase Schema, Strict Admin RLS & Storage

**What to build:** Write the Postgres SQL migration defining all 8 Tumssoles tables, indexes, `updated_at` triggers, strict `admin_users` allowlist RLS policies, and `slipper-images` Storage bucket policies, plus an automated security test verifying the SQL migration.

**Blocked by:** 04-domain-types

**Status:** done (commit `db8c0c5`, Manual Test Milestone verified: `sql-security.test.ts` 12/12 passed, 8 tables RLS + 4 storage policies verified)

**Files:**
- Create: `supabase/migrations/20261223000001_initial_schema.sql`, `tests/lib/sql-security.test.ts`

**Interfaces:**
- Produces: Postgres tables `slippers`, `slipper_images`, `colours`, `slipper_colours`, `slipper_sizes`, `store_settings`, `inquiry_logs`, `admin_users`, plus Storage bucket `slipper-images` and RLS policies.

**Acceptance Criteria:**
- [ ] Failing SQL security test written first (Red) asserting: RLS enabled on all 8 tables, zero `auth.role()` or `user_metadata`, `admin_users` allowlist used on admin writes, `UPDATE` policies include `WITH CHECK`, and `slipper-images` has `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies.
- [ ] Migration SQL created and passes `tests/lib/sql-security.test.ts` (Green).

**Manual Test Milestone:**
- Run `npx vitest run tests/lib/sql-security.test.ts` confirming all RLS and Storage security assertions pass.
