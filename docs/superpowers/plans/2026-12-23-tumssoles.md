# Tumssoles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Tumssoles—a mobile-first UNILAG footwear catalogue with Male/Female sections, Couple Set pairing, a zero-price Name-only WhatsApp Bag, and a protected Supabase-backed Admin CMS.

**Architecture:** Single full-stack Next.js (App Router, TypeScript, Tailwind CSS) application deployed on Vercel, backed by Supabase (Postgres, Auth, Storage, RLS). Server Components render public catalogue pages and OpenGraph link previews, while a local demo-data fallback lets the storefront run immediately before Supabase env vars are configured.

**Tech Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, Zod, `@supabase/ssr`, `@supabase/supabase-js`, `lucide-react`, Vitest + React Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-23-tumssoles-design.md` (with domain vocabulary in `GLOSSARY.md`).

## Global Constraints

- Mobile-first primary viewport `360px–430px` for both public storefront and `/admin`, scaling cleanly to tablet and desktop.
- Zero prices, currency symbols, or totals anywhere in UI, API payloads, or WhatsApp Inquiry text.
- Shopper Bag checkout collects **Name** only (no customer login, email, address, or online payment).
- Warm minimalist Lagos luxury tokens: background `#FAF7F2`, surface `#F3ECE2`, border `#E5DDD2`, ink `#1F1915`, muted ink `#6B5B50`, leather accent `#8C5A3C`, WhatsApp green `#1E6B47`; display font `Cormorant Garamond`, body font `Plus Jakarta Sans` via `next/font/google`.
- Next.js 15/16 async route APIs everywhere (`await params`, `await searchParams`, `await cookies()`).
- Supabase RLS security: enable RLS on every `public` table; authorize admins via `exists (select 1 from public.admin_users where user_id = (select auth.uid()))` with `TO authenticated`; never use `auth.role()` or `user_metadata`; UPDATE policies include both `USING` and `WITH CHECK`; Storage bucket `slipper-images` policies cover `SELECT`, `INSERT`, `UPDATE`, and `DELETE`; never expose `service_role` in `NEXT_PUBLIC_*` variables.
- Domain vocabulary from `GLOSSARY.md` is canonical across UI and code (`Slipper`, `Section`, `Colour`, `Single Item`, `Couple Set`, `Bag`, `WhatsApp Inquiry`, `Vendor`).

## Review Focus

- Corrupted or outdated `localStorage` bag JSON must safely fall back to an empty Bag without throwing or causing hydration mismatches (pinned in Task 3).
- Formatted or local Nigerian WhatsApp numbers (e.g. `+234 803-123-4567`, `08031234567`) must normalize to international digits (`2348031234567`) and reject invalid strings (pinned in Task 2 & Task 3).
- Couple Set matching when zero opposite-section slippers share Partner 1's Colour must return empty `exactMatches` and populated `fallbackMatches` so the shopper never hits a dead-end picker (pinned in Task 2 & Task 7).
- Out-of-stock Slippers must be excluded from Couple Set partner candidates and blocked from Bag addition; deleting a Slipper's cover image must promote the next ordered image to `isCover = true` (pinned in Task 2, Task 7, Task 10).
- Inquiry logging failure or missing Supabase configuration when clicking "Order on WhatsApp" must never block or delay opening the `wa.me` link (pinned in Task 8).

## File Structure

- `GLOSSARY.md` — Canonical domain vocabulary.
- `supabase/migrations/20261223000001_initial_schema.sql` — Tables, indexes, RLS policies, and `slipper-images` storage policies.
- `supabase/seed.sql` — Default `store_settings`, canonical `colours`, and sample Tumssoles slippers.
- `src/domain/types.ts` — Core TypeScript domain types (`Section`, `Colour`, `Slipper`, `BagItem`, `StoreSettings`, `InquiryLog`).
- `src/domain/couple-matcher.ts` — Pure Couple Set partner matching and cover-image promotion helpers.
- `src/domain/validation.ts` — Zod schemas and `normalizeWhatsAppNumber` / `slugifySlipperName`.
- `src/domain/bag.ts` — Pure `bagReducer`, `serializeBag`, `deserializeBag`, and unit count helpers.
- `src/domain/whatsapp.ts` — Pure `formatWhatsAppMessage` and `buildWhatsAppUrl`.
- `src/lib/supabase/client.ts` — Browser Supabase client.
- `src/lib/supabase/server.ts` — Server Supabase client (`await cookies()`).
- `src/lib/supabase/auth.ts` — `getCurrentAdmin()` helper verifying `admin_users` membership.
- `src/lib/demo-data.ts` — Local sample catalogue + SVG footwear placeholders in `public/demo/`.
- `src/lib/catalogue-repository.ts` — Read/write data layer with automatic demo fallback when Supabase env vars are unset.
- `src/lib/image-compression.ts` — Client-side Canvas WebP/JPEG compression helper.
- `src/proxy.ts` (or `src/middleware.ts` matching installed Next.js version) — Protects `/admin/*` (excluding `/admin/login`).
- `src/app/globals.css`, `src/app/layout.tsx` — Warm luxury theme tokens, fonts, and `BagProvider`.
- `src/app/page.tsx`, `src/app/male/page.tsx`, `src/app/female/page.tsx` — Public storefront entry and section pages.
- `src/app/slipper/[slug]/page.tsx` — Slipper detail, gallery, Share, Couple Set builder, and OpenGraph metadata.
- `src/app/bag/page.tsx`, `src/app/api/inquiries/route.ts` — Bag checkout (Name only) and non-blocking inquiry logger.
- `src/app/admin/**` & `src/components/admin/**` — Protected mobile-first CMS for Slippers, Multi-Image Uploader, Colours, Settings, and Inquiries.

---

### Task 1: Project Scaffold, Warm Luxury Design Tokens & Test Harness

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`
- Test: `tests/smoke.test.ts`

**Interfaces:**
- Produces: Next.js App Router project with Tailwind CSS tokens (`--bg-canvas: #FAF7F2`, `--bg-surface: #F3ECE2`, `--border-stone: #E5DDD2`, `--ink-espresso: #1F1915`, `--ink-cocoa: #6B5B50`, `--accent-leather: #8C5A3C`, `--accent-whatsapp: #1E6B47`), `Cormorant_Garamond` & `Plus_Jakarta_Sans` font CSS variables, and Vitest test runner (`npm test`).

- [ ] **Step 1: Scaffold Next.js App Router + install dependencies**

Run `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"` (non-interactive flags), then install `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `lucide-react`, and dev dependencies `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.

- [ ] **Step 2: Write failing smoke test**

```ts
// tests/smoke.test.ts
import { describe, expect, it } from "vitest";
import { THEME_TOKENS } from "../src/lib/theme";

describe("theme tokens", () => {
  it("exposes warm minimalist Lagos luxury palette", () => {
    expect(THEME_TOKENS.canvas).toBe("#FAF7F2");
    expect(THEME_TOKENS.whatsapp).toBe("#1E6B47");
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run tests/smoke.test.ts`
Expected: FAIL because `src/lib/theme.ts` and `vitest.config.ts` do not exist yet.

- [ ] **Step 4: Configure Vitest, `src/lib/theme.ts`, `src/app/globals.css`, `src/app/layout.tsx`, and `next.config.ts`**

Configure `vitest.config.ts` with `jsdom`, `@/` path alias, and React plugin; define `THEME_TOKENS` in `src/lib/theme.ts`; load `Cormorant_Garamond` (`--font-display`) and `Plus_Jakarta_Sans` (`--font-sans`) in `src/app/layout.tsx`; configure `next.config.ts` `images.remotePatterns` for Supabase Storage.

- [ ] **Step 5: Verify test and build pass**

Run: `npx vitest run tests/smoke.test.ts && npm run build`
Expected: PASS and clean Next.js production build.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: scaffold Next.js app with warm luxury tokens and Vitest"
```

---

### Task 2: Domain Core — Types, Couple Set Matcher & Validation Schemas

**Files:**
- Create: `src/domain/types.ts`, `src/domain/couple-matcher.ts`, `src/domain/validation.ts`
- Test: `tests/domain/couple-matcher.test.ts`, `tests/domain/validation.test.ts`

**Interfaces:**
- Produces:
  - `Section = "male" | "female" | "unisex"`
  - `Colour`, `SlipperImage`, `Slipper`, `StoreSettings`, `SingleBagItem`, `CoupleSetBagItem`, `BagItem`, `InquiryLog`
  - `matchCouplePartners(partner1: Slipper, chosenColourId: string, catalogue: Slipper[]): { exactMatches: Slipper[]; fallbackMatches: Slipper[] }`
  - `promoteNextCoverImage<T extends { id: string; isCover: boolean; sortOrder: number }>(images: T[], removedId: string): T[]`
  - `normalizeWhatsAppNumber(raw: string): string | null`
  - `slugifySlipperName(name: string): string`
  - `slipperInputSchema`, `colourInputSchema`, `storeSettingsInputSchema`, `inquiryInputSchema`

- [ ] **Step 1: Write failing tests for Couple Set matcher, cover promotion, and validation**

Include tests for:
- Male Partner 1 in Brown matches available Female + Unisex slippers carrying Brown in `exactMatches`, excluding Partner 1 itself and out-of-stock items.
- Zero exact colour matches returns `exactMatches: []` and populates `fallbackMatches` with available opposite-section styles.
- `promoteNextCoverImage` promotes lowest-`sortOrder` remaining image to `isCover = true` when the cover image is removed.
- `normalizeWhatsAppNumber` converts `+234 803-123-4567` and `08031234567` to `2348031234567`, and returns `null` for `"abc"` or `"123"`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/domain/couple-matcher.test.ts tests/domain/validation.test.ts`
Expected: FAIL with missing module errors.

- [ ] **Step 3: Implement `src/domain/types.ts`, `src/domain/couple-matcher.ts`, and `src/domain/validation.ts`**

Implement exact types, pure matching/cover-promotion logic, and Zod validation schemas.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/domain/couple-matcher.test.ts tests/domain/validation.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain tests/domain && git commit -m "feat: add domain types, couple set matcher, and validation schemas"
```

---

### Task 3: Domain Core — Bag Reducer, Storage Codec & WhatsApp Formatter

**Files:**
- Create: `src/domain/bag.ts`, `src/domain/whatsapp.ts`
- Test: `tests/domain/bag.test.ts`, `tests/domain/whatsapp.test.ts`

**Interfaces:**
- Consumes: `BagItem`, `SingleBagItem`, `CoupleSetBagItem`, `StoreSettings` from `src/domain/types.ts`; `normalizeWhatsAppNumber` from `src/domain/validation.ts`.
- Produces:
  - `BagState = { items: BagItem[] }`
  - `bagReducer(state: BagState, action: BagAction): BagState` (merges identical Single Items or identical Couple Sets by incrementing `quantity`, clamps min quantity to 1, supports `UPDATE_QTY`, `REMOVE_ITEM`, `CLEAR_BAG`, `HYDRATE`)
  - `serializeBag(state: BagState): string`
  - `deserializeBag(raw: string | null): BagState`
  - `countBagUnits(state: BagState): number`
  - `formatWhatsAppMessage(customerName: string, items: BagItem[], settings: Pick<StoreSettings, "brandName" | "whatsappGreeting">): string`
  - `buildWhatsAppUrl(whatsappNumber: string, message: string): string`

- [ ] **Step 1: Write failing tests for Bag reducer, corrupted storage recovery, and WhatsApp formatter**

Pin:
- Adding duplicate Single Item merges quantity; adding Couple Set with different Partner 2 size creates a separate entry.
- `deserializeBag("{bad json")` and `deserializeBag('{"items":[{"bad":true}]}')` safely return `{ items: [] }`.
- `formatWhatsAppMessage` includes customer name, every Single Item and Couple Set with colours, sizes, and quantities, and contains zero currency symbols (`₦`, `$`, `NGN`, `price:` numeric amounts).
- `buildWhatsAppUrl` normalizes `+234 803 123 4567` to `https://wa.me/2348031234567?text=...`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/domain/bag.test.ts tests/domain/whatsapp.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/domain/bag.ts` and `src/domain/whatsapp.ts`**

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/domain/bag.test.ts tests/domain/whatsapp.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/bag.ts src/domain/whatsapp.ts tests/domain/bag.test.ts tests/domain/whatsapp.test.ts && git commit -m "feat: add bag reducer, safe storage codec, and WhatsApp formatter"
```

---

### Task 4: Supabase Schema Migration, Strict Admin RLS, Storage Policies & Seed Data

**Files:**
- Create: `supabase/migrations/20261223000001_initial_schema.sql`, `supabase/seed.sql`, `.env.example`, `README.md`

**Interfaces:**
- Produces: Complete Postgres schema (`slippers`, `slipper_images`, `colours`, `slipper_colours`, `slipper_sizes`, `store_settings`, `inquiry_logs`, `admin_users`), RLS policies using `admin_users` allowlist (`TO authenticated`, `exists (select 1 from public.admin_users where user_id = (select auth.uid()))`, both `USING` and `WITH CHECK` on `UPDATE`), `slipper-images` Storage bucket + policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), seed SQL, and `.env.example`.

- [ ] **Step 1: Write `supabase/migrations/20261223000001_initial_schema.sql`**

Create all 8 tables, indexes, `updated_at` trigger, `enable row level security` on every table, public `SELECT` policies (`TO anon, authenticated`) for catalogue + `store_settings`, strict `admin_users`-checked write policies (`TO authenticated`) for all CMS tables, `inquiry_logs` read for admins + controlled insert, and `slipper-images` bucket + storage object policies.

- [ ] **Step 2: Write `supabase/seed.sql`, `.env.example`, and `README.md`**

Include default `store_settings` (`Tumssoles`, `2348000000000`, `"Handcrafted in Lagos • UNILAG Campus & Hostel Delivery"`), 6 canonical warm leather `colours` (Espresso, Saddle Brown, Cream, Onyx Black, Olive Suede, Cognac), 4 sample `slippers` across Male/Female/Unisex, and clear instructions for creating the first Supabase Auth user + inserting their UUID into `public.admin_users`.

- [ ] **Step 3: Verify SQL structure and env template**

Check that no `auth.role()` or `user_metadata` appears in the SQL migration and every `public` table has `enable row level security`.

- [ ] **Step 4: Commit**

```bash
git add supabase .env.example README.md && git commit -m "chore: add Supabase schema, admin RLS policies, storage rules, and seed data"
```

---

### Task 5: Supabase Clients, Admin Auth Guard & Catalogue Repository with Demo Fallback

**Files:**
- Create: `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/auth.ts`, `src/lib/demo-data.ts`, `src/lib/catalogue-repository.ts`, `src/proxy.ts` (or `src/middleware.ts`), `public/demo/*.svg`
- Test: `tests/lib/catalogue-repository.test.ts`

**Interfaces:**
- Consumes: `Slipper`, `Colour`, `StoreSettings`, `Section`, `InquiryLog` from `src/domain/types.ts`.
- Produces:
  - `isSupabaseConfigured(): boolean`
  - `createBrowserSupabaseClient()`, `createServerSupabaseClient()`, `getCurrentAdmin()`
  - `getPublicCatalogue(section?: "male" | "female"): Promise<Slipper[]>`
  - `getSlipperBySlug(slug: string): Promise<Slipper | null>`
  - `getAllColours(): Promise<Colour[]>`
  - `getStoreSettings(): Promise<StoreSettings>`
  - `logWhatsAppInquiry(input: { customerName: string; items: BagItem[]; messageText: string }): Promise<void>`

- [ ] **Step 1: Write failing tests for catalogue repository demo fallback and section filtering**

Verify that when Supabase env vars are absent, `getPublicCatalogue("male")` returns Male + Unisex demo slippers with cover images, colours, and sizes, and `getSlipperBySlug` resolves valid slugs and returns `null` for unknown slugs.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/lib/catalogue-repository.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement Supabase clients, auth guard, `src/proxy.ts` (route protection for `/admin`), SVG demo assets in `public/demo/`, `src/lib/demo-data.ts`, and `src/lib/catalogue-repository.ts`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/lib/catalogue-repository.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib src/proxy.ts public/demo tests/lib && git commit -m "feat: add Supabase clients, admin auth guard, and catalogue repository with demo fallback"
```

---

### Task 6: Mobile-First Public Storefront — Home, `/male`, `/female` & Editorial Components

**Files:**
- Create: `src/components/storefront/site-header.tsx`, `src/components/storefront/trust-strip.tsx`, `src/components/storefront/slipper-card.tsx`, `src/components/storefront/catalogue-grid.tsx`, `src/components/storefront/site-footer.tsx`
- Modify: `src/app/page.tsx`, `src/app/layout.tsx`
- Create: `src/app/male/page.tsx`, `src/app/female/page.tsx`

**Interfaces:**
- Consumes: `getPublicCatalogue`, `getAllColours`, `getStoreSettings` from `src/lib/catalogue-repository.ts`.
- Produces: Mobile-first (`360px–430px`) storefront pages with sticky header + Bag badge, editable campus trust strip, Male/Female section tabs, Couple Set entry banner, colour-filter pills, and price-free Slipper cards with colour-swatch dots and availability pills.

- [ ] **Step 1: Build reusable storefront components (`SiteHeader`, `TrustStrip`, `SlipperCard`, `CatalogueGrid`, `SiteFooter`)**

Ensure `SlipperCard` shows cover photo, section/availability badge, title, and colour swatch dots—with zero price elements.

- [ ] **Step 2: Implement `src/app/page.tsx`, `src/app/male/page.tsx`, and `src/app/female/page.tsx`**

Use Server Components with `await searchParams` support for `?colour=` filtering and clean OpenGraph metadata.

- [ ] **Step 3: Verify TypeScript & Next.js build**

Run: `npm run build`
Expected: PASS with `/`, `/male`, `/female` compiled cleanly.

- [ ] **Step 4: Commit**

```bash
git add src/components/storefront src/app && git commit -m "feat: build mobile-first storefront home, male, and female sections"
```

---

### Task 7: Slipper Detail Page, Swipeable Gallery, Share & Couple Set Builder

**Files:**
- Create: `src/components/storefront/photo-gallery.tsx`, `src/components/storefront/share-button.tsx`, `src/components/storefront/couple-set-picker.tsx`, `src/components/storefront/slipper-configurator.tsx`, `src/app/slipper/[slug]/page.tsx`
- Test: `tests/components/slipper-configurator.test.tsx`

**Interfaces:**
- Consumes: `matchCouplePartners` from `src/domain/couple-matcher.ts`; `getSlipperBySlug`, `getPublicCatalogue` from `src/lib/catalogue-repository.ts`; `useBag` from `src/components/bag/bag-provider.tsx` (or thin bag hook interface).
- Produces: `/slipper/[slug]` with `generateMetadata` (OpenGraph image + title + description for WhatsApp previews), swipeable photo gallery with lightbox zoom, 1-tap Share button (Web Share API + copy fallback), colour & size pickers, quantity stepper, inline Couple Set builder, and sticky thumb-zone CTA.

- [ ] **Step 1: Write failing component tests for `SlipperConfigurator`**

Test:
- Selecting colour + size and clicking "Add to Bag" dispatches a `SingleBagItem`.
- Toggling "Make it a Couple Set" shows colour-matched opposite-section Partner 2 styles first, and falls back cleanly with a toggle when none match the exact colour.
- Out-of-stock slipper renders `Out of Stock` badge and disables Add to Bag.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/slipper-configurator.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `PhotoGallery`, `ShareButton`, `CoupleSetPicker`, `SlipperConfigurator`, and `src/app/slipper/[slug]/page.tsx`**

- [ ] **Step 4: Run tests and build**

Run: `npx vitest run tests/components/slipper-configurator.test.tsx && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/storefront src/app/slipper tests/components/slipper-configurator.test.tsx && git commit -m "feat: add slipper detail page, swipeable gallery, share, and couple set builder"
```

---

### Task 8: Bag Provider, `/bag` Checkout View & Non-Blocking Inquiry Logger

**Files:**
- Create: `src/components/bag/bag-provider.tsx`, `src/components/bag/bag-view.tsx`, `src/app/bag/page.tsx`, `src/app/api/inquiries/route.ts`
- Modify: `src/app/layout.tsx`
- Test: `tests/components/bag-view.test.tsx`

**Interfaces:**
- Consumes: `bagReducer`, `serializeBag`, `deserializeBag`, `countBagUnits` from `src/domain/bag.ts`; `formatWhatsAppMessage`, `buildWhatsAppUrl` from `src/domain/whatsapp.ts`; `inquiryInputSchema` from `src/domain/validation.ts`; `logWhatsAppInquiry` from `src/lib/catalogue-repository.ts`.
- Produces: Global `BagProvider` (`useBag()`), `/bag` UI collecting **Name** only with sticky "Order on WhatsApp" CTA, and `POST /api/inquiries` endpoint.

- [ ] **Step 1: Write failing tests for `BagView`**

Test:
- Submitting with empty Name shows validation message and does not open WhatsApp.
- Submitting with valid Name calls `/api/inquiries` (using `keepalive: true` / fire-and-forget) and opens the formatted `https://wa.me/...` URL even if `/api/inquiries` rejects or returns 500.
- Renders both Single Items and Couple Sets with quantity +/- and remove controls, and zero prices.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components/bag-view.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `BagProvider`, `BagView`, `src/app/bag/page.tsx`, `src/app/api/inquiries/route.ts`, and wire `BagProvider` into `src/app/layout.tsx`**

- [ ] **Step 4: Run tests and build**

Run: `npx vitest run tests/components/bag-view.test.tsx && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/bag src/app/bag src/app/api/inquiries src/app/layout.tsx tests/components/bag-view.test.tsx && git commit -m "feat: add Bag provider, Name-only WhatsApp checkout, and inquiry logging"
```

---

### Task 9: Admin Login, Protected CMS Shell, Inventory Dashboard, Colours, Settings & Inquiries

**Files:**
- Create: `src/app/admin/login/page.tsx`, `src/app/admin/layout.tsx`, `src/components/admin/admin-shell.tsx`, `src/app/admin/page.tsx`, `src/app/admin/colours/page.tsx`, `src/components/admin/colour-manager.tsx`, `src/app/admin/settings/page.tsx`, `src/components/admin/settings-form.tsx`, `src/app/admin/inquiries/page.tsx`, `src/app/admin/actions.ts`

**Interfaces:**
- Consumes: `getCurrentAdmin`, `createServerSupabaseClient`, `slipperInputSchema`, `colourInputSchema`, `storeSettingsInputSchema`.
- Produces: Mobile-friendly `/admin` dashboard (search, section filter, quick Available/Out-of-Stock toggle, delete), `/admin/colours` CRUD, `/admin/settings` CRUD, `/admin/inquiries` log table, and Server Actions verifying `getCurrentAdmin()` on every mutation.

- [ ] **Step 1: Implement `/admin/login` and `/admin/layout.tsx` + `AdminShell`**

Ensure unauthenticated or non-allowlisted users are redirected to `/admin/login`, and `AdminShell` provides thumb-friendly mobile navigation tabs (`Slippers`, `Colours`, `Settings`, `Inquiries`, `View Store`).

- [ ] **Step 2: Implement `/admin/actions.ts`, `/admin` dashboard, `/admin/colours`, `/admin/settings`, and `/admin/inquiries`**

All Server Actions validate inputs with Zod and verify `getCurrentAdmin()` before mutating Supabase.

- [ ] **Step 3: Verify build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/app/admin src/components/admin && git commit -m "feat: add protected Admin CMS dashboard, colours, settings, and inquiries"
```

---

### Task 10: Admin Slipper Editor & Phone-Friendly Multi-Image Uploader with Compression

**Files:**
- Create: `src/lib/image-compression.ts`, `src/components/admin/multi-image-uploader.tsx`, `src/components/admin/slipper-form.tsx`, `src/app/admin/slippers/new/page.tsx`, `src/app/admin/slippers/[id]/page.tsx`
- Test: `tests/lib/image-compression.test.ts`

**Interfaces:**
- Consumes: `promoteNextCoverImage` from `src/domain/couple-matcher.ts`; `slugifySlipperName`, `slipperInputSchema` from `src/domain/validation.ts`; Server Actions in `src/app/admin/actions.ts`.
- Produces: `compressImageFile(file: File, options?: { maxDimension?: number; quality?: number }): Promise<File>`, multi-image uploader supporting multi-select from phone gallery, upload progress, cover selection, reorder up/down, and delete with automatic cover promotion, plus Slipper create/edit form (name, slug, section, availability, description, highlights, shared Colour chips + inline New Colour modal, EU `37`–`46` + custom size pills).

- [ ] **Step 1: Write failing test for `compressImageFile` dimension calculation and fallback**

Test `calculateScaledDimensions(width, height, maxDimension)` and verify `compressImageFile` safely returns the original file when canvas context is unavailable (e.g. non-browser test env) without throwing.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/lib/image-compression.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/image-compression.ts`, `MultiImageUploader`, `SlipperForm`, `/admin/slippers/new`, and `/admin/slippers/[id]`**

- [ ] **Step 4: Run full test suite and production build**

Run: `npx vitest run && npm run build`
Expected: ALL tests pass and production build succeeds cleanly.

- [ ] **Step 5: Commit**

```bash
git add src/lib/image-compression.ts src/components/admin src/app/admin/slippers tests/lib/image-compression.test.ts && git commit -m "feat: add mobile multi-image uploader, compression, and slipper CMS editor"
```
