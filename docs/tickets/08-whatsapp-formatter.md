# 08: WhatsApp Message Formatter & URL Builder

**What to build:** Implement pure formatting of the Bag + Customer Name into the approved price-free WhatsApp Inquiry message and normalized `https://wa.me/<number>?text=...` URL.

**Blocked by:** 06-validation-and-phone-normalizer, 07-bag-reducer-and-storage-codec

**Status:** done (commit `0349e75`, Manual Test Milestone verified: `whatsapp.test.ts` 7/7 passed, zero prices & exact template verified)

**Files:**
- Create: `src/domain/whatsapp.ts`, `tests/domain/whatsapp.test.ts`

**Interfaces:**
- Consumes: `BagItem`, `StoreSettings` from `src/domain/types.ts`; `normalizeWhatsAppNumber` from `src/domain/validation.ts`.
- Produces:
  - `formatWhatsAppMessage(customerName: string, items: BagItem[], settings: Pick<StoreSettings, "brandName" | "whatsappGreeting">): string`
  - `buildWhatsAppUrl(whatsappNumber: string, message: string): string`

**Acceptance Criteria:**
- [ ] Failing tests written first (Red) verifying Single Item + Couple Set formatting, Customer Name, zero currency symbols (`₦`, `$`, `NGN`), and `wa.me` URL encoding.
- [ ] Implementation passes all tests (Green).
- [ ] `npx vitest run tests/domain/whatsapp.test.ts` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/domain/whatsapp.test.ts` and inspect generated message text confirming zero prices and exact structure.
