# 07: Bag Reducer & Safe Storage Codec

**What to build:** Implement the pure Bag state reducer (supporting Single Items and Couple Sets, merging identical configurations, clamping quantities) and a resilient `localStorage` serializer/deserializer that safely recovers from corrupted or outdated JSON.

**Blocked by:** 04-domain-types

**Status:** done (commit `9ff5d47`, Manual Test Milestone verified: `bag.test.ts` 9/9 passed, corrupt JSON fallback verified)

**Files:**
- Create: `src/domain/bag.ts`, `tests/domain/bag.test.ts`

**Interfaces:**
- Consumes: `BagItem`, `SingleBagItem`, `CoupleSetBagItem` from `src/domain/types.ts`.
- Produces:
  - `BagState = { items: BagItem[] }`
  - `BagAction` union (`ADD_ITEM`, `UPDATE_QTY`, `REMOVE_ITEM`, `CLEAR_BAG`, `HYDRATE`)
  - `bagReducer(state: BagState, action: BagAction): BagState`
  - `serializeBag(state: BagState): string`
  - `deserializeBag(raw: string | null): BagState`
  - `countBagUnits(state: BagState): number`

**Acceptance Criteria:**
- [ ] Failing tests written first (Red) for merging identical items, separating distinct sizes/partners, min qty 1 clamp, and corrupted/malformed JSON recovery.
- [ ] Implementation passes all tests (Green).
- [ ] `npx vitest run tests/domain/bag.test.ts` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/domain/bag.test.ts` verifying corrupt `localStorage` recovery returns `{ items: [] }` without throwing.
