# 20: Slipper Detail Page & Configurator

**What to build:** Implement `SlipperConfigurator` (colour swatches, EU size pills, quantity stepper, inline "Make it a Couple Set" toggle, sticky bottom CTA, and Out of Stock guard) and `/slipper/[slug]` with `await params` and `generateMetadata` for rich WhatsApp OpenGraph link previews.

**Blocked by:** 18-photo-gallery-and-share-button, 19-couple-set-picker

**Status:** done (commit `6b6393d`, Manual Test Milestone verified: `slipper-configurator.test.tsx` & `npm run build` passed)

**Files:**
- Create: `src/components/storefront/slipper-configurator.tsx`, `src/app/slipper/[slug]/page.tsx`, `tests/components/slipper-configurator.test.tsx`

**Interfaces:**
- Consumes: `PhotoGallery`, `ShareButton`, `CoupleSetPicker`, `useBag()`, `getSlipperBySlug`, `getPublicCatalogue`.
- Produces: `/slipper/[slug]` route + `SlipperConfigurator` component + component tests.

**Acceptance Criteria:**
- [ ] Failing component tests written first (Red) covering: adding Single Item to Bag, Couple Set matching & adding, and Out of Stock disabling Add to Bag.
- [ ] `generateMetadata` sets OpenGraph title, description, and cover image URL.
- [ ] `npx vitest run tests/components/slipper-configurator.test.tsx && npm run build` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/components/slipper-configurator.test.tsx`; verify Single Item add, Couple Set add, sticky bottom CTA, and Out of Stock guard.
