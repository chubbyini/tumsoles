# Tumssoles Implementation Plan (30-Ticket Breakdown)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Tumssoles—a mobile-first UNILAG footwear catalogue with Male/Female sections, Couple Set pairing, a zero-price Name-only WhatsApp Bag, and a protected Supabase-backed Admin CMS.

**Architecture:** Single full-stack Next.js (App Router, TypeScript, Tailwind CSS) application deployed on Vercel, backed by Supabase (Postgres, Auth, Storage, RLS). Server Components render public catalogue pages and OpenGraph link previews, while a local demo-data fallback lets the storefront run immediately before Supabase env vars are configured.

**Tech Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, Zod, `@supabase/ssr`, `@supabase/supabase-js`, `lucide-react`, Vitest + React Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-23-tumssoles-design.md` (with domain vocabulary in `GLOSSARY.md`).

**Ticket Tracker:** `docs/tickets/README.md` (30 self-contained tickets `01`–`30`, each with TDD acceptance criteria and an explicit **Manual Test Milestone**).

## Global Constraints

- Mobile-first primary viewport `360px–430px` for both public storefront and `/admin`, scaling cleanly to tablet and desktop.
- Zero prices, currency symbols, or totals anywhere in UI, API payloads, or WhatsApp Inquiry text.
- Shopper Bag checkout collects **Name** only (no customer login, email, address, or online payment).
- Warm minimalist Lagos luxury tokens: background `#FAF7F2`, surface `#F3ECE2`, border `#E5DDD2`, ink `#1F1915`, muted ink `#6B5B50`, leather accent `#8C5A3C`, WhatsApp green `#1E6B47`; display font `Cormorant Garamond`, body font `Plus Jakarta Sans` via `next/font/google`.
- Next.js 15/16 async route APIs everywhere (`await params`, `await searchParams`, `await cookies()`).
- Supabase RLS security: enable RLS on every `public` table; authorize admins via `exists (select 1 from public.admin_users where user_id = (select auth.uid()))` with `TO authenticated`; never use `auth.role()` or `user_metadata`; UPDATE policies include both `USING` and `WITH CHECK`; Storage bucket `slipper-images` policies cover `SELECT`, `INSERT`, `UPDATE`, and `DELETE`; never expose `service_role` in `NEXT_PUBLIC_*` variables.
- Domain vocabulary from `GLOSSARY.md` is canonical across UI and code (`Slipper`, `Section`, `Colour`, `Single Item`, `Couple Set`, `Bag`, `WhatsApp Inquiry`, `Vendor`).

## Review Focus

- Corrupted or outdated `localStorage` bag JSON must safely fall back to an empty Bag without throwing or causing hydration mismatches (Ticket 07).
- Formatted or local Nigerian WhatsApp numbers (e.g. `+234 803-123-4567`, `08031234567`) must normalize to international digits (`2348031234567`) and reject invalid strings (Tickets 06 & 08).
- Couple Set matching when zero opposite-section slippers share Partner 1's Colour must return empty `exactMatches` and populated `fallbackMatches` so the shopper never hits a dead-end picker (Tickets 05 & 19).
- Out-of-stock Slippers must be excluded from Couple Set partner candidates and blocked from Bag addition; deleting a Slipper's cover image must promote the next ordered image to `isCover = true` (Tickets 05, 20, & 26).
- Inquiry logging failure or missing Supabase configuration when clicking "Order on WhatsApp" must never block or delay opening the `wa.me` link (Ticket 22).

## File Structure

- `GLOSSARY.md` — Canonical domain vocabulary.
- `docs/tickets/01..30-*.md` — 30 individual tickets with blocking edges, interfaces, acceptance criteria, and Manual Test Milestones.
- `supabase/migrations/20261223000001_initial_schema.sql` — Tables, indexes, RLS policies, and `slipper-images` storage policies.
- `supabase/seed.sql` — Default `store_settings`, canonical `colours`, and sample Tumssoles slippers.
- `src/domain/*` — Pure domain types, `couple-matcher.ts`, `validation.ts`, `bag.ts`, `whatsapp.ts`.
- `src/lib/*` — `theme.ts`, `image-compression.ts`, `supabase/*`, `demo-data.ts`, `catalogue-repository.ts`.
- `src/components/*` — Storefront, Bag, and Admin CMS UI components.
- `src/app/*` — App Router pages, `/api/inquiries`, and `/admin/*` Server Actions & routes.

## 30-Ticket Execution Sequence

See `docs/tickets/README.md` and each individual ticket file (`docs/tickets/01-scaffold-nextjs.md` through `docs/tickets/30-e2e-qa-and-final-review.md`) for exact interfaces, steps, and Manual Test Milestones:

- **Foundation (01–13):** `01` Scaffold Next.js → `02` Vitest & Theme Tokens / `03` Demo SVGs → `04` Domain Types → `05` Couple Matcher, `06` Validation, `07` Bag Reducer → `08` WhatsApp Formatter, `09` Image Compression, `10` Supabase Schema & RLS → `11` Seed & Docs, `12` Supabase Clients & Guard → `13` Catalogue Repository & Demo Fallback.
- **Storefront & Bag (14–22):** `14` BagProvider & Header/TrustStrip → `15` SlipperCard & CatalogueGrid → `16` Home Page, `17` Male/Female Pages, `18` PhotoGallery & ShareButton, `19` CoupleSetPicker → `20` Slipper Detail Page & Configurator → `21` Inquiries API → `22` Bag Page & WhatsApp Checkout.
- **Admin CMS (23–28):** `23` Admin Login & Mobile Shell → `24` Admin Server Actions → `25` Admin Inventory Dashboard, `26` Multi-Image Uploader → `27` Slipper Create/Edit Editor, `28` Colours, Settings & Inquiries Pages.
- **Polish & QA (29–30):** `29` Error/Loading/404 & A11y Polish → `30` E2E Browser QA (`390x844` & `1280x800`) & Whole-Branch Final Review.
