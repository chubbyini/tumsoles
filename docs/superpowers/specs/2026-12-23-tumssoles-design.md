# Tumssoles — Design Document

## 1. Intent & Why
Tumssoles is a mobile-first footwear catalogue and admin CMS built for **UNILAG students (ages 16–25)**. Discovery happens on Instagram, TikTok, and WhatsApp links, while price quotes and payment happen conversationally on WhatsApp. Tumssoles gives shoppers a warm, trustworthy, minimalist-luxury showroom to browse Male and Female slippers/sandals, pair two different styles into a **Couple Set**, build a multi-item **Bag**, and send one pre-filled order inquiry straight to the vendor's WhatsApp—while giving the vendor a mobile-friendly Admin CMS to manage unlimited slippers, multiple photos per item, colours, sizes, availability, and WhatsApp settings without touching code.

## 2. Goals, Non-Goals & Anti-Goals
**Goals:**
- Mobile-first UX (`360px–430px` primary viewport, thumb-zone actions, clean desktop scaling) for both the storefront and `/admin`.
- Dedicated **Male** and **Female** sections (plus optional **Unisex** tagging in CMS so a style appears in both).
- **Couple Set** builder: pair two different slipper styles (boyfriend + girlfriend), defaulting to matching the same canonical colour (with override allowed for another colour/style), each with its own size.
- Multi-item **Bag** (client-side, zero login) holding Single Items and Couple Sets, asking only for the customer's **Name** before opening one combined WhatsApp order message.
- Rich WhatsApp/Instagram link previews + one-tap **Share** button on every slipper.
- Protected **Admin CMS (`/admin`)** for unlimited slippers, multi-image uploads (cover photo, reorder, client-side compression), shared Colour palette, Sizes, Availability toggle, and Store Settings.

**Non-Goals:**
- Displayed prices, discounts, or totals (vendor quotes prices directly on WhatsApp).
- Online payment gateways or checkout processing.
- Customer accounts, logins, or order tracking portals.
- Per-size or per-colour numeric stock tracking (binary `Available` / `Out of Stock` per slipper for v1).
- Multi-vendor marketplace support.

**Anti-Goals:**
- Heavy uncompressed images that crawl on Nigerian 3G/4G mobile data.
- Cold, sterile, or generic template styling that feels untrustworthy to campus shoppers.
- Free-text colour fields per slipper that break Couple Set colour matching.
- Desktop-only CMS forms that are awkward to use when uploading photos from a phone.

## 3. Domain Vocabulary
Canonical domain terms and `_Avoid_` lists live in [`GLOSSARY.md`](../../../GLOSSARY.md):
- **Slipper**, **Section** (`male | female | unisex`), **Colour**, **Single Item**, **Couple Set**, **Bag**, **WhatsApp Inquiry**, and **Vendor**.

## 4. Brand Direction & Mobile UX (UNILAG 16–25)
- **Warm Minimalist Lagos Luxury:**
  - Palette: Warm ivory/linen canvas (`#FAF7F2`), soft sand cards (`#F3ECE2`), warm stone borders (`#E5DDD2`), deep espresso ink (`#1F1915`), muted cocoa secondary text (`#6B5B50`), saddle-leather accent (`#8C5A3C`), refined deep WhatsApp green (`#1E6B47`).
  - Typography: Editorial serif display headings (`Cormorant Garamond`) paired with crisp modern geometric sans body text (`Plus Jakarta Sans`).
  - Trust & reassurance cues: Full-bleed swipeable real photos (with zoom), editable campus trust banner (default: *"Handcrafted in Lagos • UNILAG Campus & Hostel Delivery"*), clear *"Confirm price & pay directly on WhatsApp"* copy, zero forced sign-up.
- **Fast on Mobile Data:** Client-side WebP/JPEG compression before upload (max 1600px, ~0.82 quality) + Next.js responsive image loading.

## 5. Architecture Approaches Considered & Selected
- **Option A — Single Full-Stack Next.js (App Router, TypeScript, Tailwind CSS) + Supabase (Postgres, Auth, Storage, RLS), deployed on Vercel *(Selected)*:**
  - One codebase and deployment for the public storefront and `/admin`.
  - Server Components provide fast mobile first-paint and automatic per-slipper OpenGraph previews for WhatsApp/Instagram sharing.
  - Supabase provides Postgres, Auth, Storage CDN, and Row-Level Security without maintaining a separate backend server.
- **Option B — Next.js + Neon Postgres + Cloudinary + Built-in Auth *(Rejected)*:**
  - Extra services to wire up and more auth boilerplate for v1.
- **Option C — Separate Vite SPAs on Netlify + Standalone Node API *(Rejected)*:**
  - Multiple deployments, cold-start latency on free API hosts, and weaker social link previews.

## 6. Routes, Data Model & Flows

### 6.1 Public Storefront
- `/` — Editorial hero + campus trust line, Male / Female section switcher, Couple Set highlight, and catalogue grid with colour-swatch previews and availability pills.
- `/male` and `/female` — Shareable section pages (including Unisex styles) with optional colour filter pills.
- `/slipper/[slug]` — Swipeable multi-photo gallery + thumbnail strip + zoom, Share button (Web Share API with copy-link fallback), colour swatches, EU size pills, quantity stepper, inline **"Make it a Couple Set"** builder, and sticky bottom CTA (`Add to Bag` / `Add Couple Set to Bag`). Out-of-stock slippers show an `Out of Stock` badge and disable adding to bag.
- `/bag` — Review Single Items and Couple Sets, adjust quantities or remove items, enter **Name** (only required field), and tap sticky **Order on WhatsApp**.

**Couple Set Builder Logic:**
- When toggled on Slipper 1 (with Colour C chosen), the Partner 2 picker defaults to **available** slippers from the **opposite section** (`male` → `female` + `unisex`; `female` → `male` + `unisex`; `unisex` → all) that carry **Colour C**.
- Shoppers can tap **"Show all styles / other colours"** to pair with any available style or pick a different colour for Partner 2.
- Partner 2's size must be selected before adding the Couple Set to the Bag.

### 6.2 Protected Admin CMS (`/admin`)
- `/admin/login` — Email/password login via Supabase Auth (no public signup).
- `/admin` — Mobile-friendly slipper list with search, section filter, quick Available / Out of Stock toggle, edit/delete, and Add Slipper CTA.
- `/admin/slippers/new` & `/admin/slippers/[id]` — Name, auto-generated editable slug, section (`male | female | unisex`), availability toggle, description & highlights, multi-image uploader (select multiple phone photos, client-side compression, set cover, reorder, delete), shared Colour selector + inline "Add New Colour", and Size selector (preset EU `37`–`46` + custom sizes).
- `/admin/colours` — Manage shared canonical Colours (add, edit name/hex, delete if unused).
- `/admin/settings` — Edit `brand_name`, `whatsapp_number` (international digits, e.g. `2348012345678`), `campus_trust_line`, and `whatsapp_greeting`.
- `/admin/inquiries` — Read-only list of recent WhatsApp inquiries.

### 6.3 Database Schema (Supabase Postgres + RLS)
- `slippers` (`id`, `name`, `slug`, `section`, `description`, `highlights`, `is_available`, `featured`, `sort_order`, `created_at`, `updated_at`)
- `slipper_images` (`id`, `slipper_id`, `storage_path`, `url`, `is_cover`, `sort_order`, `created_at`)
- `colours` (`id`, `name`, `hex`, `sort_order`, `created_at`)
- `slipper_colours` (`slipper_id`, `colour_id`)
- `slipper_sizes` (`id`, `slipper_id`, `label`, `sort_order`)
- `store_settings` (singleton row `id = 1`: `brand_name`, `whatsapp_number`, `campus_trust_line`, `whatsapp_greeting`, `updated_at`)
- `inquiry_logs` (`id`, `customer_name`, `items_json`, `message_text`, `created_at`)
- `admin_users` (`user_id`, `created_at`) — explicit allowlist of authenticated admin UUIDs.
- **Storage Bucket:** `slipper-images` (public read, authenticated admin `SELECT` / `INSERT` / `UPDATE` / `DELETE`).
- **RLS:** Public read on catalogue tables and `store_settings`; authenticated admin (`exists (select 1 from public.admin_users where user_id = (select auth.uid()))`) full CRUD on catalogue, settings, storage, and `inquiry_logs` reads; validated `inquiry_logs` insert via Next.js Route Handler (fire-and-forget when opening WhatsApp; failure to log must never block the WhatsApp redirect).

### 6.4 WhatsApp Message Format
```text
Hello Tumssoles! My name is <Customer Name>.
I'd like to inquire about the following from your catalogue:

1. <Slipper Name> (<Section>)
   Colour: <Colour> | Size: <Size> | Qty: <Qty>

2. Couple Set (Qty: <Qty>)
   • Partner 1: <Slipper 1 Name> — <Colour 1>, Size <Size 1>
   • Partner 2: <Slipper 2 Name> — <Colour 2>, Size <Size 2>

Please let me know the prices and availability. Thank you!
```
URL: `https://wa.me/<whatsapp_number>?text=<encodeURIComponent(message)>`.

## 7. Approved Designer Calls
1. **Added `Unisex`** alongside Male and Female in the CMS so unisex slides/palms appear in both sections automatically.
2. **Added `/admin/inquiries`** lightweight log so the vendor can see which styles are requested most (runs in the background and never blocks WhatsApp).
3. **Default EU sizes `37–46`** as quick-toggle presets in the CMS, plus custom size entry.
4. **Shared Colour list** in the CMS (with inline "New Colour" creation) so Couple Set colour-matching stays clean.
5. **Single-admin Supabase Auth login** (no public sign-up page) + editable Store Settings for the WhatsApp number and campus trust banner.
6. **One-tap Share button** on every slipper so students can send styles to their partner/group chat with WhatsApp image previews.

## 8. Left to the Builder
- Exact UI primitive components (accessible Tailwind components for sheets, dialogs, and swipeable galleries).
- Exact client-side image compression implementation (native Canvas WebP/JPEG encoder with safe fallback).
- Testing framework configuration (Vitest + React Testing Library) and component/module folder decomposition.
- Deployment setup documentation (Supabase project + Vercel env vars checklist).
