# Tumssoles — 30-Ticket Implementation Tracker

Each ticket is a self-contained vertical or foundational slice with TDD acceptance criteria and an explicit **Manual Test Milestone** verified upon completion.

| # | Ticket | Blocked By | Status | Manual Test Milestone |
|---|--------|------------|--------|-----------------------|
| 01 | [Scaffold Next.js App & Dependencies](./01-scaffold-nextjs.md) | None | done (`5385b14`) | Build & load `http://localhost:3000` at `390x844` with zero errors |
| 02 | [Vitest & Warm Luxury Theme Tokens](./02-vitest-and-theme-tokens.md) | 01 | done (`e560555`) | `vitest` smoke test passes & `#FAF7F2` / serif+sans tokens verified |
| 03 | [Demo Footwear SVG Assets](./03-demo-footwear-assets.md) | 01 | done (`d0cc549`) | All `public/demo/*.svg` multi-angle files valid & crisp at 4:5 |
| 04 | [Domain Types (Glossary-Aligned)](./04-domain-types.md) | 02 | done (`bc2e8cb`) | `tsc --noEmit` passes & zero price/currency fields exist |
| 05 | [Couple Set Matcher & Cover Promotion](./05-couple-set-matcher.md) | 04 | done (`a87f191`) | `couple-matcher.test.ts` passes all opposite-section & fallback cases |
| 06 | [Validation Schemas & Phone Normalizer](./06-validation-and-phone-normalizer.md) | 04 | done (`0939806`) | `validation.test.ts` passes Nigerian `+234`/`080` normalization |
| 07 | [Bag Reducer & Safe Storage Codec](./07-bag-reducer-and-storage-codec.md) | 04 | done (`9ff5d47`) | `bag.test.ts` passes corrupt JSON recovery & Couple Set unit count |
| 08 | [WhatsApp Message Formatter & URL Builder](./08-whatsapp-formatter.md) | 06, 07 | done (`0349e75`) | `whatsapp.test.ts` passes with exact template & zero prices |
| 09 | [Client-Side Image Compression Utility](./09-image-compression-util.md) | 02 | done (`42a0dd2`) | `image-compression.test.ts` passes scaling & non-browser fallback |
| 10 | [Supabase Schema, Strict Admin RLS & Storage](./10-supabase-schema-and-rls.md) | 04 | done (`db8c0c5`) | `sql-security.test.ts` confirms RLS on all tables & 4 storage policies |
| 11 | [Supabase Seed SQL & Setup Docs](./11-supabase-seed-and-setup-docs.md) | 10 | done (`bda7e39`) | `.env.example` clean & `README.md` covers Supabase/admin/Vercel setup |
| 12 | [Supabase Clients & Admin Route Guard](./12-supabase-clients-and-admin-guard.md) | 10 | done (`65bb4ad`) | `npm run build` passes & `/admin` redirects unauthenticated requests |
| 13 | [Catalogue Repository & Demo Fallback](./13-catalogue-repository-and-demo-fallback.md) | 03, 05, 12 | done (`151df64`) | `catalogue-repository.test.ts` passes section & slug queries in demo mode |
| 14 | [Bag Provider, Header, Trust Strip & Footer](./14-bag-provider-header-and-trust-strip.md) | 07, 13 | done (`9813637`) | `npm run build` & `390x844` header/trust/bag badge layout verified |
| 15 | [Slipper Card & Catalogue Grid](./15-slipper-card-and-catalogue-grid.md) | 14 | done (`f75b758`) | `npm run build` & 2-col mobile grid with zero prices & colour chips |
| 16 | [Storefront Home Page](./16-storefront-home-page.md) | 15 | done (`b07e465`) | `http://localhost:3000` at `390x844` shows hero, sections & Couple Set CTA |
| 17 | [Male & Female Section Pages](./17-male-and-female-section-pages.md) | 15 | done (`40ca9c3`) | `/male` & `/female` filter Unisex + `?colour=` cleanly |
| 18 | [Swipeable Photo Gallery & Share Button](./18-photo-gallery-and-share-button.md) | 14 | done (`f239fa8`) | Gallery scroll-snap, lightbox zoom & Share fallback compile cleanly |
| 19 | [Couple Set Partner Picker](./19-couple-set-picker.md) | 05, 14 | done (`a19120a`) | Partner 2 surfaces matching-colour opposite-section styles + fallback |
| 20 | [Slipper Detail Page & Configurator](./20-slipper-detail-page-and-configurator.md) | 18, 19 | done (`6b6393d`) | `slipper-configurator.test.tsx` passes Single, Couple Set & Out-of-Stock |
| 21 | [Inquiries API Route](./21-inquiries-api-route.md) | 06, 13 | done (`ac40317`) | `inquiries.test.ts` passes 200/201 valid & 400 invalid payloads |
| 22 | [Bag Page & Name-Only WhatsApp Checkout](./22-bag-page-and-whatsapp-checkout.md) | 08, 20, 21 | done (`a8d5a48`) | `bag-view.test.tsx` passes Name check, `wa.me` URL & non-blocking log |
| 23 | [Admin Login & Mobile CMS Shell](./23-admin-login-and-shell.md) | 12 | done (`5014ea4`) | `/admin/login` at `390x844` clean, no public signup, setup notice shown |
| 24 | [Admin Server Actions (Auth & Zod Guarded)](./24-admin-server-actions.md) | 06, 12 | done (`42f36c3`) | `tsc --noEmit` & audit confirms `getCurrentAdmin()` on every mutation |
| 25 | [Admin Slipper Inventory Dashboard](./25-admin-inventory-dashboard.md) | 23, 24 | done (`f5bc800`) | `npm run build` & mobile search/filter/availability toggle verified |
| 26 | [Admin Multi-Image Uploader](./26-admin-multi-image-uploader.md) | 05, 09, 23 | done (`8546281`) | `multi-image-uploader.test.tsx` passes reorder, cover & delete promotion |
| 27 | [Admin Slipper Create & Edit Editor](./27-admin-slipper-editor.md) | 24, 26 | done (`d709948`) | `npm run build` & auto-slug, EU 37–46 + custom sizes, inline colour modal |
| 28 | [Admin Colours, Settings & Inquiries Pages](./28-admin-colours-settings-inquiries.md) | 23, 24 | done (`dd852b3`) | `npm run build`, live `wa.me` preview & mobile cards verified |
| 29 | [Error, Loading, 404 & A11y Polish](./29-error-loading-and-a11y-polish.md) | 16, 17, 20, 22, 28 | done (`6d0feaf`) | `npm run lint` & `tsc --noEmit` clean; `/slipper/missing` 404 verified |
| 30 | [E2E QA Walkthrough & Whole-Branch Review](./30-e2e-qa-and-final-review.md) | 29 | done (`feat/tumssoles-v1`) | Full tests, build, `390x844` + `1280x800` browser QA & `pro` review pass |
