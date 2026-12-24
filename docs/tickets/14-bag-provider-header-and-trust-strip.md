# 14: Bag Provider, Header, Trust Strip & Footer

**What to build:** Create the client `BagProvider` (`useBag()`), sticky mobile-first `SiteHeader` (brand mark, Male/Female links, live Bag unit badge), editable `TrustStrip` (campus reassurance cue), and `SiteFooter`, wired into `src/app/layout.tsx`.

**Blocked by:** 07-bag-reducer-and-storage-codec, 13-catalogue-repository-and-demo-fallback

**Status:** done (commit `9813637`, Manual Test Milestone verified: `npm run build` & `102/102` tests passed, `/admin` chrome exclusion verified)

**Files:**
- Create: `src/components/bag/bag-provider.tsx`, `src/components/storefront/site-header.tsx`, `src/components/storefront/trust-strip.tsx`, `src/components/storefront/site-footer.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: `bagReducer`, `serializeBag`, `deserializeBag`, `countBagUnits` from `src/domain/bag.ts`; `getStoreSettings` from `src/lib/catalogue-repository.ts`.
- Produces: `BagProvider`, `useBag()` hook, `SiteHeader`, `TrustStrip`, `SiteFooter`.

**Acceptance Criteria:**
- [ ] `BagProvider` hydrates safely in `useEffect` (no SSR hydration mismatch) and persists changes to `localStorage`.
- [ ] `SiteHeader` shows Male, Female, and Bag count badge cleanly on `360px–430px` viewports.
- [ ] `TrustStrip` displays `storeSettings.campusTrustLine` and "Confirm price & pay directly on WhatsApp".
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Run `npm run build` and verify `390x844` layout shows sticky warm header, trust strip, and Bag badge with zero horizontal overflow.
