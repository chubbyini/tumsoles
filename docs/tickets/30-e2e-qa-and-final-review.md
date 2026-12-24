# 30: E2E QA Walkthrough & Whole-Branch Review

**What to build:** Run the complete automated verification suite (`npx vitest run`, `npm run lint`, `npm run build`), perform a live browser QA walkthrough at mobile (`390x844`) and desktop (`1280x800`) viewports covering the full shopper & admin redirect flows, and complete a whole-branch final review (`main..HEAD`).

**Blocked by:** 29-error-loading-and-a11y-polish

**Status:** done (Manual Test Milestone verified: 27/27 test files [192/192 tests], lint, tsc, build, live 390x844 & 1280x800 browser QA, and whole-branch `pro` review + hardening pass)

**Files:**
- Verify entire repository (`main..HEAD`)

**Interfaces:**
- Consumes: All tickets 01–29.
- Produces: Verified passing test suite, clean production build, live browser QA evidence at `390x844` and `1280x800`, and final `sdd-reviewer` whole-branch sign-off.

**Acceptance Criteria:**
- [ ] `npx vitest run` — all tests pass.
- [ ] `npm run lint` and `npm run build` — zero errors.
- [ ] Live browser QA at `390x844` and `1280x800` verifies: Home → Male/Female → Slipper gallery & Share → Couple Set → Bag (Name only + `wa.me` URL with zero prices) → `/admin` redirect to `/admin/login`.
- [ ] Whole-branch `sdd-reviewer` (`pro` model) returns Spec ✅ and Code Quality Approved.

**Manual Test Milestone:**
- Confirm live browser screenshots/report at `390x844` & `1280x800` with zero console errors, zero prices anywhere, working Couple Set + Bag + `wa.me` message, and clean whole-branch review.
