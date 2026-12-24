# 21: Inquiries API Route

**What to build:** Implement `POST /api/inquiries` to validate WhatsApp Inquiry payloads with `inquiryInputSchema` and persist them to Supabase `inquiry_logs` when configured (or return a clean no-op success in demo mode).

**Blocked by:** 06-validation-and-phone-normalizer, 13-catalogue-repository-and-demo-fallback

**Status:** done (commit `ac40317`, Manual Test Milestone verified: `inquiries.test.ts` 7/7 passed, `npm run build` passed)

**Files:**
- Create: `src/app/api/inquiries/route.ts`, `tests/api/inquiries.test.ts`

**Interfaces:**
- Consumes: `inquiryInputSchema` from `src/domain/validation.ts`; `logWhatsAppInquiry` from `src/lib/catalogue-repository.ts`.
- Produces: `POST(req: Request): Promise<Response>` returning `201` on valid inquiry, `400` on invalid payload.

**Acceptance Criteria:**
- [ ] Failing tests written first (Red) for valid payload (`201`) and missing name / empty items (`400`).
- [ ] Implementation passes all tests (Green).
- [ ] `npx vitest run tests/api/inquiries.test.ts` passes.

**Manual Test Milestone:**
- Run `npx vitest run tests/api/inquiries.test.ts` confirming `201` on valid inquiry and `400` on missing Name or empty Bag.
