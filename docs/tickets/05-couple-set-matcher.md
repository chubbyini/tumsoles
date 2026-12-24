# 05: Couple Set Matcher & Cover Promotion

**What to build:** Implement the pure domain logic for matching Couple Set Partner 2 slippers (opposite-section, same canonical Colour first, graceful fallback when no exact colour match exists, excluding out-of-stock and Partner 1 itself) and promoting the next cover image when a cover photo is removed.

**Blocked by:** 04-domain-types

**Status:** done (commit `a87f191`, Manual Test Milestone verified: 9/9 couple-matcher tests passed, 15/15 total, tsc & lint 0 errors)

**Files:**
- Create: `src/domain/couple-matcher.ts`, `tests/domain/couple-matcher.test.ts`

**Interfaces:**
- Consumes: `Slipper`, `Section` from `src/domain/types.ts`.
- Produces:
  - `matchCouplePartners(partner1: Slipper, chosenColourId: string, catalogue: Slipper[]): { exactMatches: Slipper[]; fallbackMatches: Slipper[] }`
  - `promoteNextCoverImage<T extends { id: string; isCover: boolean; sortOrder: number }>(images: T[], removedId: string): T[]`

**Acceptance Criteria:**
- [ ] Failing tests written first (Red) covering: Male → Female+Unisex exact colour match, zero-match fallback, out-of-stock exclusion, self-exclusion, and cover-image promotion on delete.
- [ ] Minimal pure implementation passes all tests (Green).
- [ ] `npx vitest run tests/domain/couple-matcher.test.ts` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/domain/couple-matcher.test.ts` and confirm all 5+ edge cases pass in verbose output.
