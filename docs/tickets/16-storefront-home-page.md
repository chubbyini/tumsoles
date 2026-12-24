# 16: Storefront Home Page

**What to build:** Implement `src/app/page.tsx` with the warm minimalist Lagos luxury editorial hero for UNILAG students, Male & Female quick-jump section cards, Couple Set spotlight callout, and the interactive `CatalogueGrid`.

**Blocked by:** 15-slipper-card-and-catalogue-grid

**Status:** done (commit `b07e465`, Manual Test Milestone verified: `home-page.test.tsx` & `npm run build` passed, zero prices)

**Files:**
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `getPublicCatalogue`, `getAllColours`, `getStoreSettings` from `src/lib/catalogue-repository.ts`; `CatalogueGrid` from `src/components/storefront/catalogue-grid.tsx`.
- Produces: Server-rendered `/` storefront route with `await searchParams` support (`?colour=`).

**Acceptance Criteria:**
- [ ] Displays warm ivory/sand hero with editorial serif headline, Male & Female section cards, and Couple Set explanation banner.
- [ ] Zero prices anywhere on the page.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Load `http://localhost:3000` at `390x844` (or check build + browser snapshot) and verify hero, Male/Female cards, Couple Set callout, and slipper card links.
