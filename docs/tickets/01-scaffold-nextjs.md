# 01: Scaffold Next.js App & Dependencies

**What to build:** Initialize the Next.js App Router TypeScript + Tailwind CSS project in the repository root with Supabase, Zod, Lucide, and Vitest dependencies, plus `next.config.ts` configured for local demo SVGs and Supabase Storage remote images.

**Blocked by:** None (can start immediately)

**Status:** done (commit `5385b14`, Manual Test Milestone verified: `npm run build`, `tsc --noEmit`, `npm run lint` pass; `next start -p 3101` HTTP 200 OK)

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

**Interfaces:**
- Produces: Working Next.js App Router workspace with `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `lucide-react`, `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, and `next.config.ts` (`images.dangerouslyAllowSVG: true`, `images.remotePatterns` allowing `https://*.supabase.co/**`).

**Acceptance Criteria:**
- [ ] Scaffolded into `.tmp-next` (preserving `.git`, `GLOSSARY.md`, and `docs/`), copied into repo root, and `.tmp-next` removed.
- [ ] All runtime and test dependencies installed cleanly in `package.json` + `package-lock.json`.
- [ ] `package.json` defines `"test": "vitest run"`.
- [ ] `npm run build` succeeds with exit code 0.

**Manual Test Milestone:**
- Run `npm run build` and verify `http://localhost:3000` (via brief `npm run start` or `npm run dev` check) loads cleanly at `390x844` with zero console or build errors.
