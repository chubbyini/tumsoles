-- Tumssoles Initial Schema, Strict Admin RLS & Storage Policies
-- Canonical terms: Slipper, Section, Colour, Single Item, Couple Set, Bag, WhatsApp Inquiry, Vendor.

-- ============================================================================
-- 1. Tables (all 8 in public schema)
-- ============================================================================

create table public.slippers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  section text not null check (section in ('male', 'female', 'unisex')),
  description text not null default '',
  highlights text[] not null default '{}',
  is_available boolean not null default true,
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.slipper_images (
  id uuid primary key default gen_random_uuid(),
  slipper_id uuid not null references public.slippers(id) on delete cascade,
  storage_path text not null,
  url text not null,
  is_cover boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.colours (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  hex text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.slipper_colours (
  slipper_id uuid not null references public.slippers(id) on delete cascade,
  colour_id uuid not null references public.colours(id) on delete restrict,
  primary key (slipper_id, colour_id)
);

create table public.slipper_sizes (
  id uuid primary key default gen_random_uuid(),
  slipper_id uuid not null references public.slippers(id) on delete cascade,
  label text not null,
  sort_order int not null default 0,
  unique (slipper_id, label)
);

create table public.store_settings (
  id int primary key check (id = 1),
  brand_name text not null default 'Tumssoles',
  whatsapp_number text not null,
  campus_trust_line text not null,
  whatsapp_greeting text not null,
  updated_at timestamptz not null default now()
);

create table public.inquiry_logs (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  items_json jsonb not null,
  message_text text not null,
  created_at timestamptz not null default now()
);

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. Indexes
-- ============================================================================

create index idx_slippers_section_available_sort
  on public.slippers (section, is_available, sort_order);

create index idx_slippers_featured
  on public.slippers (featured, sort_order);

create index idx_slipper_images_slipper_sort
  on public.slipper_images (slipper_id, sort_order);

create index idx_slipper_colours_colour_id
  on public.slipper_colours (colour_id);

create index idx_slipper_sizes_slipper_sort
  on public.slipper_sizes (slipper_id, sort_order);

create index idx_inquiry_logs_created_at
  on public.inquiry_logs (created_at desc);

-- ============================================================================
-- 3. updated_at Trigger Function & Triggers
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_slippers_updated_at
  before update on public.slippers
  for each row
  execute function public.set_updated_at();

create trigger set_store_settings_updated_at
  before update on public.store_settings
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- 4. Enable Row Level Security on ALL 8 Tables
-- ============================================================================

alter table public.slippers enable row level security;
alter table public.slipper_images enable row level security;
alter table public.colours enable row level security;
alter table public.slipper_colours enable row level security;
alter table public.slipper_sizes enable row level security;
alter table public.store_settings enable row level security;
alter table public.inquiry_logs enable row level security;
alter table public.admin_users enable row level security;

-- ============================================================================
-- 5. RLS Policies: Catalogue Tables & Store Settings
-- ============================================================================

-- slippers
create policy "Public read slippers"
  on public.slippers
  for select
  to anon, authenticated
  using (true);

create policy "Admin insert slippers"
  on public.slippers
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin update slippers"
  on public.slippers
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin delete slippers"
  on public.slippers
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

-- slipper_images
create policy "Public read slipper_images"
  on public.slipper_images
  for select
  to anon, authenticated
  using (true);

create policy "Admin insert slipper_images"
  on public.slipper_images
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin update slipper_images"
  on public.slipper_images
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin delete slipper_images"
  on public.slipper_images
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

-- colours
create policy "Public read colours"
  on public.colours
  for select
  to anon, authenticated
  using (true);

create policy "Admin insert colours"
  on public.colours
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin update colours"
  on public.colours
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin delete colours"
  on public.colours
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

-- slipper_colours
create policy "Public read slipper_colours"
  on public.slipper_colours
  for select
  to anon, authenticated
  using (true);

create policy "Admin insert slipper_colours"
  on public.slipper_colours
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin update slipper_colours"
  on public.slipper_colours
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin delete slipper_colours"
  on public.slipper_colours
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

-- slipper_sizes
create policy "Public read slipper_sizes"
  on public.slipper_sizes
  for select
  to anon, authenticated
  using (true);

create policy "Admin insert slipper_sizes"
  on public.slipper_sizes
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin update slipper_sizes"
  on public.slipper_sizes
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin delete slipper_sizes"
  on public.slipper_sizes
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

-- store_settings
create policy "Public read store_settings"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

create policy "Admin insert store_settings"
  on public.store_settings
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin update store_settings"
  on public.store_settings
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin delete store_settings"
  on public.store_settings
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 6. RLS Policies: admin_users
-- ============================================================================

create policy "Authenticated users read own admin_users row"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================================
-- 7. RLS Policies: inquiry_logs
-- ============================================================================

create policy "Public insert validated inquiry_logs"
  on public.inquiry_logs
  for insert
  to anon, authenticated
  with check (
    char_length(trim(customer_name)) > 0
    and char_length(trim(customer_name)) <= 120
    and jsonb_typeof(items_json) = 'array'
    and jsonb_array_length(items_json) > 0
    and jsonb_array_length(items_json) <= 50
    and char_length(trim(message_text)) > 0
    and char_length(trim(message_text)) <= 4000
  );

create policy "Admin read inquiry_logs"
  on public.inquiry_logs
  for select
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin delete inquiry_logs"
  on public.inquiry_logs
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 8. Storage Bucket & Scoped RLS Policies (slipper-images)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'slipper-images',
  'slipper-images',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public read slipper-images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'slipper-images');

create policy "Admin insert slipper-images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'slipper-images'
    and exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin update slipper-images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'slipper-images'
    and exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'slipper-images'
    and exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );

create policy "Admin delete slipper-images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'slipper-images'
    and exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid())
    )
  );
