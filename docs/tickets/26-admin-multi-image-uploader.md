# 26: Admin Multi-Image Uploader

**What to build:** Build `MultiImageUploader` so the Vendor can select multiple photos from a phone gallery, compress them via `compressImageFile`, upload to Supabase Storage `slipper-images`, set a Cover photo, reorder images up/down, and delete images with automatic cover promotion via `promoteNextCoverImage`.

**Blocked by:** 05-couple-set-matcher, 09-image-compression-util, 23-admin-login-and-shell

**Status:** done (commit `8546281`, Manual Test Milestone verified: `multi-image-uploader.test.tsx` 7/7 & `npm run build` passed)

**Files:**
- Create: `src/components/admin/multi-image-uploader.tsx`, `tests/components/multi-image-uploader.test.tsx`

**Interfaces:**
- Consumes: `compressImageFile` from `src/lib/image-compression.ts`; `promoteNextCoverImage` from `src/domain/couple-matcher.ts`; `createBrowserSupabaseClient` from `src/lib/supabase/client.ts`.
- Produces: `MultiImageUploader({ images, onChange })` + unit/component tests.

**Acceptance Criteria:**
- [ ] Failing component tests written first (Red) verifying reorder up/down, Cover selection, and automatic cover promotion when deleting the current cover image.
- [ ] Implementation passes all tests (Green).
- [ ] `npx vitest run tests/components/multi-image-uploader.test.tsx` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/components/multi-image-uploader.test.tsx` confirming reorder, cover badge toggle, and cover promotion on delete.
