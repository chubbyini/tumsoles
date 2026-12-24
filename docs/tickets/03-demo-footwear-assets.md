# 03: Demo Footwear SVG Assets

**What to build:** Create crisp, warm-minimalist multi-angle SVG illustrations for 6 Lagos leather slipper/palm/slide styles under `public/demo/` so the storefront looks editorial and complete out of the box before Supabase photos are uploaded.

**Blocked by:** 01-scaffold-nextjs

**Status:** done (commit `d0cc549`, Manual Test Milestone verified: all 12 `public/demo/*.svg` files valid 400x500 XML)

**Files:**
- Create: `public/demo/lagos-palm-1.svg`, `public/demo/lagos-palm-2.svg`, `public/demo/yaba-cross-1.svg`, `public/demo/yaba-cross-2.svg`, `public/demo/ikoyi-mule-1.svg`, `public/demo/ikoyi-mule-2.svg`, `public/demo/unilag-slide-1.svg`, `public/demo/unilag-slide-2.svg`, `public/demo/lekki-strap-1.svg`, `public/demo/lekki-strap-2.svg`, `public/demo/akoka-weave-1.svg`, `public/demo/akoka-weave-2.svg`

**Interfaces:**
- Produces: 12 4:5 aspect-ratio (`400x500` viewBox) SVG files under `public/demo/` styled in the Tumssoles warm ivory/sand/espresso/leather palette.

**Acceptance Criteria:**
- [ ] At least 2 distinct angle/detail SVGs per demo style (12 files total).
- [ ] Every SVG is valid XML with `viewBox="0 0 400 500"` and warm luxury tones.

**Manual Test Milestone:**
- Verify all 12 `public/demo/*.svg` files exist, are non-empty valid SVGs, and render cleanly without broken XML tags.
