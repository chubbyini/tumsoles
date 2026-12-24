# 24: Admin Server Actions (Auth & Zod Guarded)

**What to build:** Implement all protected Admin CMS Server Actions in `src/app/admin/actions.ts` for Slipper create/update/delete/availability toggle, Colour create/update/delete, Store Settings update, and Sign Out—every mutation verifying `getCurrentAdmin()` and validating inputs with Zod.

**Blocked by:** 06-validation-and-phone-normalizer, 12-supabase-clients-and-admin-guard

**Status:** done (commit `42f36c3`, Manual Test Milestone verified: `admin-actions.test.ts` 13/13 & `tsc --noEmit` passed)

**Files:**
- Create: `src/app/admin/actions.ts`

**Interfaces:**
- Consumes: `getCurrentAdmin`, `createServerSupabaseClient`, `slipperInputSchema`, `colourInputSchema`, `storeSettingsInputSchema`.
- Produces: `saveSlipperAction`, `toggleSlipperAvailabilityAction`, `deleteSlipperAction`, `createColourAction`, `updateColourAction`, `deleteColourAction`, `updateStoreSettingsAction`, `signOutAdminAction`.

**Acceptance Criteria:**
- [ ] Every mutation calls `getCurrentAdmin()` before any Supabase write and rejects unauthorized callers.
- [ ] Every mutation validates payloads with Zod and calls `revalidatePath` for public and admin routes.
- [ ] `npx tsc --noEmit` passes cleanly.

**Manual Test Milestone:**
- Run `npx tsc --noEmit` and audit every exported action in `src/app/admin/actions.ts` to confirm `getCurrentAdmin()` guard and Zod validation.
