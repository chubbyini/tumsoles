# 13: Catalogue Repository & Demo Fallback

**What to build:** Create `src/lib/demo-data.ts` (6 Lagos/UNILAG sample Slippers using `public/demo/*.svg`, 6 canonical Colours, EU sizes 37–46, including 1 Out of Stock style) and `src/lib/catalogue-repository.ts` which serves live Supabase data when configured and falls back cleanly to demo data locally.

**Blocked by:** 03-demo-footwear-assets, 05-couple-set-matcher, 12-supabase-clients-and-admin-guard

**Status:** done (commit `151df64`, Manual Test Milestone verified: `catalogue-repository.test.ts` 11/11 passed, 94/94 total tests)

**Files:**
- Create: `src/lib/demo-data.ts`, `src/lib/catalogue-repository.ts`, `tests/lib/catalogue-repository.test.ts`

**Interfaces:**
- Consumes: `Slipper`, `Colour`, `StoreSettings`, `InquiryLog`, `BagItem` from `src/domain/types.ts`; `createServerSupabaseClient`, `isSupabaseConfigured` from `src/lib/supabase/server.ts`.
- Produces:
  - `getPublicCatalogue(section?: "male" | "female"): Promise<Slipper[]>`
  - `getSlipperBySlug(slug: string): Promise<Slipper | null>`
  - `getAllColours(): Promise<Colour[]>`
  - `getStoreSettings(): Promise<StoreSettings>`
  - `getAdminSlippers(): Promise<Slipper[]>`
  - `getSlipperById(id: string): Promise<Slipper | null>`
  - `getInquiryLogs(): Promise<InquiryLog[]>`
  - `logWhatsAppInquiry(input: { customerName: string; items: BagItem[]; messageText: string }): Promise<void>`

**Acceptance Criteria:**
- [ ] Failing tests written first (Red) verifying `getPublicCatalogue("male")` returns Male + Unisex slippers, `getSlipperBySlug` resolves valid slugs and returns `null` for unknown slugs, and images are ordered with cover first.
- [ ] Implementation passes all tests (Green).
- [ ] `npx vitest run tests/lib/catalogue-repository.test.ts` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/lib/catalogue-repository.test.ts` confirming Male/Female/Unisex filtering and demo fallback work without Supabase credentials.
