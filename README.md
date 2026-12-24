# Tumssoles

Mobile-first footwear catalogue and Vendor CMS for UNILAG campus shoppers. Shoppers browse Male and Female Slipper Sections (including Unisex styles), match two different Slippers in a shared Colour as a Couple Set, build a zero-login Bag, and send a combined WhatsApp Inquiry directly to the Vendor.

> Tumssoles displays zero prices or totals in the storefront — the Vendor confirms pricing and payment directly on WhatsApp.

## Tech Stack

- **Framework:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Backend & Storage:** Supabase (Postgres, Auth, Storage, Row-Level Security)
- **Validation:** Zod
- **Testing:** Vitest & React Testing Library
- **Deployment:** Vercel

---

## 1. Local Development (Demo Mode)

Tumssoles includes a built-in local demo catalogue (6 warm-leather Slippers, 6 canonical Colours, and local SVG imagery in `public/demo/`) so you can run the app immediately without Supabase credentials:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the storefront.

Useful verification scripts:

```bash
npm test         # Run Vitest unit & security tests
npm run lint     # Run ESLint
npm run build    # Production build & typecheck
```

---

## 2. Environment Variables

Copy `.env.example` to `.env.local` when connecting a live Supabase project:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase project publishable key (preferred if enabled in your project) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project `anon` public key (fallback if not using publishable key) |

**Security note:** Never place a Supabase `service_role` key in any `NEXT_PUBLIC_*` variable or commit `.env.local`.

---

## 3. Supabase Database, RLS & Seed Setup

### Option A: Supabase Dashboard (SQL Editor)

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** → **New query**, paste the contents of [`supabase/migrations/20261223000001_initial_schema.sql`](./supabase/migrations/20261223000001_initial_schema.sql), and run it. This creates:
   - Tables: `slippers`, `slipper_images`, `colours`, `slipper_colours`, `slipper_sizes`, `store_settings`, `inquiry_logs`, and `admin_users`
   - Row-Level Security (RLS) policies on all 8 tables
   - Public `slipper-images` Storage bucket and scoped admin storage policies
3. Open a new SQL query, paste the contents of [`supabase/seed.sql`](./supabase/seed.sql), and run it. The seed is idempotent and inserts:
   - Singleton `store_settings` (`id = 1`, `brand_name = 'Tumssoles'`, placeholder WhatsApp number `2348000000000`, campus trust line, and greeting)
   - 6 canonical warm-leather `colours` (`Espresso`, `Saddle Brown`, `Cream`, `Onyx Black`, `Olive Suede`, `Cognac`)
   - 6 sample `slippers` (`Lagos Palm`, `Yaba Cross`, `Ikoyi Mule`, `UNILAG Slide`, `Lekki Strap`, and out-of-stock `Akoka Weave`) with demo images, shared colour links, and EU sizes `37`–`46`

### Option B: Supabase CLI

```bash
supabase link --project-ref <your-project-ref>
supabase db push
psql "$SUPABASE_DB_URL" -f supabase/seed.sql
```

---

## 4. Create the First Vendor Account (`/admin`)

Public sign-up is disabled. Only Supabase Auth users whose UUID exists in `public.admin_users` can sign in to `/admin` and modify catalogue data or store settings.

1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter the Vendor email and password and create the user.
3. Copy the newly created user's **User UID**.
4. In **SQL Editor**, insert that UUID into `public.admin_users`:

   ```sql
   insert into public.admin_users (user_id)
   values ('00000000-0000-0000-0000-000000000000')
   on conflict (user_id) do nothing;
   ```
   *(Replace the placeholder UUID with the copied User UID.)*

5. Visit `/admin/login`, sign in with the Vendor credentials, and update your real WhatsApp number and campus trust line under **Settings** (`/admin/settings`).

---

## 5. Deploy to Vercel

1. Push your repository to GitHub/GitLab/Bitbucket and import it into [Vercel](https://vercel.com/new) using the Next.js preset.
2. Under **Project Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (and/or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
3. Trigger a deployment.
4. Once live, verify:
   - Storefront routes `/`, `/male`, `/female`, and `/bag` load with seeded Slippers and Colours.
   - Sharing a Slipper URL renders rich OpenGraph previews.
   - `/admin` redirects unauthenticated requests to `/admin/login`, and signing in with your allowlisted Vendor user opens the CMS.
