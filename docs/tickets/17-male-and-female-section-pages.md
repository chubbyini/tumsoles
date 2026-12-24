# 17: Male & Female Section Pages

**What to build:** Implement dedicated shareable `/male` and `/female` storefront routes that include `Unisex` Slippers, support `?colour=` filtering via `await searchParams`, and provide section-specific OpenGraph metadata.

**Blocked by:** 15-slipper-card-and-catalogue-grid

**Status:** done (commit `40ca9c3`, Manual Test Milestone verified: `section-pages.test.tsx` & `npm run build` passed, zero prices)

**Files:**
- Create: `src/app/male/page.tsx`, `src/app/female/page.tsx`

**Interfaces:**
- Consumes: `getPublicCatalogue("male" | "female")`, `getAllColours` from `src/lib/catalogue-repository.ts`; `CatalogueGrid` from `src/components/storefront/catalogue-grid.tsx`.
- Produces: `/male` and `/female` Next.js App Router pages.

**Acceptance Criteria:**
- [ ] `/male` shows Male + Unisex Slippers only; `/female` shows Female + Unisex Slippers only.
- [ ] Uses `await searchParams` for `?colour=` filtering.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Verify `/male` and `/female` render their respective sections + Unisex items and filter cleanly by `?colour=`.
