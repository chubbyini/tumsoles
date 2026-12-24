# 06: Validation Schemas & Phone Normalizer

**What to build:** Implement Zod validation schemas for Slippers, Colours, Store Settings, and WhatsApp Inquiries, plus Nigerian/international WhatsApp number normalization and Slipper slugification.

**Blocked by:** 04-domain-types

**Status:** done (commit `0939806`, Manual Test Milestone verified: `validation.test.ts` 15/15 passed, strict zero-price schemas verified)

**Files:**
- Create: `src/domain/validation.ts`, `tests/domain/validation.test.ts`

**Interfaces:**
- Consumes: `Section` from `src/domain/types.ts`.
- Produces:
  - `normalizeWhatsAppNumber(raw: string): string | null`
  - `slugifySlipperName(name: string): string`
  - `slipperInputSchema`, `colourInputSchema`, `storeSettingsInputSchema`, `inquiryInputSchema`

**Acceptance Criteria:**
- [ ] Failing tests written first (Red) for `+234 803-123-4567`, `08031234567` → `2348031234567`, invalid phone numbers → `null`, slugification, and Zod schemas.
- [ ] Implementation passes all tests (Green) with zero price fields accepted.
- [ ] `npx vitest run tests/domain/validation.test.ts` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/domain/validation.test.ts` and verify Nigerian local/international number normalization and schema rejections.
