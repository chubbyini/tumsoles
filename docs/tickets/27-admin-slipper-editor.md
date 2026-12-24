# 27: Admin Slipper Create & Edit Editor

**What to build:** Implement `SlipperForm` and `/admin/slippers/new` + `/admin/slippers/[id]` with name, auto-generated editable slug, Section selector (`male | female | unisex`), availability & featured toggles, description, highlights, `MultiImageUploader`, shared Colour multi-select + inline "New Colour" creator, and EU `37`–`46` preset pills + custom size entry.

**Blocked by:** 24-admin-server-actions, 26-admin-multi-image-uploader

**Status:** done (commit `d709948`, Manual Test Milestone verified: `slipper-form.test.tsx` 5/5 & `npm run build` passed)

**Files:**
- Create: `src/components/admin/slipper-form.tsx`, `src/app/admin/slippers/new/page.tsx`, `src/app/admin/slippers/[id]/page.tsx`

**Interfaces:**
- Consumes: `MultiImageUploader`, `saveSlipperAction`, `createColourAction`, `slugifySlipperName`, `getAllColours`, `getSlipperById`.
- Produces: Full mobile-friendly Slipper create and edit flows in `/admin`.

**Acceptance Criteria:**
- [ ] Auto-generates slug from Name until manually edited.
- [ ] Includes EU `37`–`46` quick-toggle pills + custom size input, shared Colour chips + inline New Colour creation, and `MultiImageUploader`.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Run `npm run build` and verify `/admin/slippers/new` & `/admin/slippers/[id]` handle auto-slug, EU size toggles, custom sizes, and inline colour creation.
