# 09: Client-Side Image Compression Utility

**What to build:** Implement client-side image dimension scaling and Canvas WebP/JPEG compression (max 1600px, ~0.82 quality) with a safe fallback when Canvas is unavailable (e.g. non-browser test environments) so phone uploads stay fast on 3G/4G.

**Blocked by:** 02-vitest-and-theme-tokens

**Status:** done (commit `42a0dd2`, Manual Test Milestone verified: `image-compression.test.ts` 13/13 passed, scaling & fallback verified)

**Files:**
- Create: `src/lib/image-compression.ts`, `tests/lib/image-compression.test.ts`

**Interfaces:**
- Produces:
  - `calculateScaledDimensions(width: number, height: number, maxDimension: number): { width: number; height: number }`
  - `compressImageFile(file: File, options?: { maxDimension?: number; quality?: number }): Promise<File>`

**Acceptance Criteria:**
- [ ] Failing tests written first (Red) for landscape, portrait, and already-small dimension calculations plus non-throwing fallback in `jsdom`.
- [ ] Implementation passes all tests (Green).
- [ ] `npx vitest run tests/lib/image-compression.test.ts` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/lib/image-compression.test.ts` verifying aspect-ratio preservation and safe fallback.
