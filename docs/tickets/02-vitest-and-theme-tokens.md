# 02: Vitest & Warm Luxury Theme Tokens

**What to build:** Configure Vitest + React Testing Library and establish Tumssoles's warm minimalist Lagos luxury design tokens and typography (`Cormorant Garamond` + `Plus Jakarta Sans`) in the root layout and stylesheet.

**Blocked by:** 01-scaffold-nextjs

**Status:** done (commit `e560555`, Manual Test Milestone verified: `npx vitest run tests/smoke.test.ts` 2/2 passed; `#FAF7F2` & font variables verified)

**Files:**
- Create: `vitest.config.ts`, `tests/setup.ts`, `src/lib/theme.ts`, `tests/smoke.test.ts`
- Modify: `src/app/globals.css`, `src/app/layout.tsx`

**Interfaces:**
- Consumes: Ticket 01 Next.js + Vitest dependencies.
- Produces: `THEME_TOKENS` (`canvas: "#FAF7F2"`, `surface: "#F3ECE2"`, `border: "#E5DDD2"`, `espresso: "#1F1915"`, `cocoa: "#6B5B50"`, `leather: "#8C5A3C"`, `whatsapp: "#1E6B47"`), CSS custom properties in `src/app/globals.css`, and `Cormorant_Garamond` (`--font-display`) + `Plus_Jakarta_Sans` (`--font-sans`) in `src/app/layout.tsx`.

**Acceptance Criteria:**
- [ ] `tests/smoke.test.ts` written first (Red), fails before `src/lib/theme.ts` exists, then passes (Green).
- [ ] `vitest.config.ts` resolves `@/*` to `./src/*` and loads `@testing-library/jest-dom`.
- [ ] `npm test` and `npm run build` both pass.

**Manual Test Milestone:**
- Run `npx vitest run tests/smoke.test.ts` and verify `src/app/globals.css` + `src/app/layout.tsx` apply `#FAF7F2` background and display/sans font variables cleanly.
