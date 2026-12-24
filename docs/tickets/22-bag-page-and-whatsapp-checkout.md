# 22: Bag Page & Name-Only WhatsApp Checkout

**What to build:** Build `BagView` and `/bag` showing Single Items and Couple Sets with quantity +/- and remove controls, a single required **Name** input, and a sticky **"Order on WhatsApp"** CTA that logs the inquiry non-blockingly and opens the formatted `wa.me` chat URL.

**Blocked by:** 08-whatsapp-formatter, 20-slipper-detail-page-and-configurator, 21-inquiries-api-route

**Status:** done (commit `a8d5a48`, Manual Test Milestone verified: `bag-view.test.tsx` 5/5 & `npm run build` passed)

**Files:**
- Create: `src/components/bag/bag-view.tsx`, `src/app/bag/page.tsx`, `tests/components/bag-view.test.tsx`

**Interfaces:**
- Consumes: `useBag()`, `formatWhatsAppMessage`, `buildWhatsAppUrl`, `getStoreSettings`.
- Produces: `/bag` page + `BagView` + component tests.

**Acceptance Criteria:**
- [ ] Failing tests written first (Red) verifying: empty Name shows validation error without opening WhatsApp; valid Name opens `https://wa.me/...` with Single Item + Couple Set details even if `fetch("/api/inquiries")` rejects; zero prices rendered.
- [ ] `npx vitest run tests/components/bag-view.test.tsx && npm run build` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/components/bag-view.test.tsx` confirming Name-only checkout, formatted `wa.me` link, and resilience if inquiry logging fails.
