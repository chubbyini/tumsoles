# 18: Swipeable Photo Gallery & Share Button

**What to build:** Build the mobile-first `PhotoGallery` (horizontal scroll-snap swipeable photos, active indicator dots, thumbnail strip, and full-screen lightbox zoom) and `ShareButton` (Web Share API with clipboard copy fallback and confirmation toast/label).

**Blocked by:** 14-bag-provider-header-and-trust-strip

**Status:** done (commit `f239fa8`, Manual Test Milestone verified: `photo-gallery-share.test.tsx` & `npm run build` passed)

**Files:**
- Create: `src/components/storefront/photo-gallery.tsx`, `src/components/storefront/share-button.tsx`

**Interfaces:**
- Consumes: `SlipperImage` from `src/domain/types.ts`.
- Produces: `PhotoGallery({ images, slipperName })`, `ShareButton({ title, text, url? })`.

**Acceptance Criteria:**
- [ ] `PhotoGallery` supports touch swipe (`snap-x snap-mandatory`), thumbnail click selection, and tap-to-zoom lightbox with close button.
- [ ] `ShareButton` uses `navigator.share` when available and falls back to `navigator.clipboard.writeText` showing `"Link copied"`.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Verify `PhotoGallery` thumbnails/lightbox and `ShareButton` compile cleanly and fit `390x844` without overflow.
