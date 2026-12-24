# 15: Slipper Card & Catalogue Grid

**What to build:** Build `SlipperCard` (4:5 photo, Available/Out of Stock pill, Section eyebrow, Slipper name, Colour swatch dots, zero prices) and `CatalogueGrid` (Section tabs + Colour filter pills + empty state) for mobile-first browsing.

**Blocked by:** 14-bag-provider-header-and-trust-strip

**Status:** done (commit `f75b758`, Manual Test Milestone verified: `npm run build` & `catalogue-grid.test.tsx` 6/6 passed, zero prices)

**Files:**
- Create: `src/components/storefront/slipper-card.tsx`, `src/components/storefront/catalogue-grid.tsx`

**Interfaces:**
- Consumes: `Slipper`, `Colour` from `src/domain/types.ts`.
- Produces: `SlipperCard({ slipper }: { slipper: Slipper })`, `CatalogueGrid({ slippers, colours, initialSection?, activeColourId? })`.

**Acceptance Criteria:**
- [ ] `SlipperCard` displays zero price or currency text, renders cover image with `next/image`, shows `Out of Stock` badge when `!slipper.isAvailable`, and shows colour dots.
- [ ] `CatalogueGrid` renders 2-column mobile grid (`grid-cols-2 gap-3`), scaling to 3–4 columns on desktop, with working colour filter pills.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Run `npm run build` and confirm 2-column mobile card grid and colour filter pills work with zero prices displayed.
