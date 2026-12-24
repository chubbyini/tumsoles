# 19: Couple Set Partner Picker

**What to build:** Build `CoupleSetPicker` allowing shoppers on a Slipper page to pair a second different Slipper style—defaulting to available opposite-section styles in the same canonical Colour, with a clear fallback notice and toggle to browse all styles/colours, plus Partner 2 Size selection.

**Blocked by:** 05-couple-set-matcher, 14-bag-provider-header-and-trust-strip

**Status:** done (commit `a19120a`, Manual Test Milestone verified: `couple-set-picker.test.tsx` 4/4 & `npm run build` passed)

**Files:**
- Create: `src/components/storefront/couple-set-picker.tsx`

**Interfaces:**
- Consumes: `Slipper`, `Colour` from `src/domain/types.ts`; `matchCouplePartners` from `src/domain/couple-matcher.ts`.
- Produces: `CoupleSetPicker({ partner1, chosenColour, catalogue, selectedPartner2, selectedColour2, selectedSize2, onSelectPartner2, onSelectColour2, onSelectSize2 })`.

**Acceptance Criteria:**
- [ ] Displays colour-matched opposite-section Partner 2 styles first.
- [ ] When `exactMatches` is empty, displays a friendly notice and automatically shows `fallbackMatches` so the user is never stuck.
- [ ] Includes "Show all styles / other colours" toggle and Partner 2 colour/size selectors.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Verify Partner 2 picker prioritizes matching-colour opposite-section styles and gracefully shows fallback styles when none match.
