-- Tumssoles Idempotent Seed Data
-- Canonical terms: Slipper, Section, Colour, Single Item, Couple Set, Bag, WhatsApp Inquiry, Vendor.
-- Safe to run multiple times against a database migrated with 20261223000001_initial_schema.sql.

-- ============================================================================
-- 1. Singleton Store Settings (id = 1)
-- ============================================================================

insert into public.store_settings (
  id,
  brand_name,
  whatsapp_number,
  campus_trust_line,
  whatsapp_greeting
)
values (
  1,
  'Tumssoles',
  '2348000000000',
  'Handcrafted in Lagos • UNILAG Campus & Hostel Delivery',
  'Hello Tumssoles!'
)
on conflict (id) do nothing;

-- ============================================================================
-- 2. Canonical Warm-Leather Colours (6 shades)
-- ============================================================================

insert into public.colours (name, hex, sort_order)
values
  ('Espresso', '#3B2820', 1),
  ('Saddle Brown', '#8C5A3C', 2),
  ('Cream', '#EDE3D2', 3),
  ('Onyx Black', '#1F1915', 4),
  ('Olive Suede', '#5B6148', 5),
  ('Cognac', '#A65E38', 6)
on conflict (name) do nothing;

-- ============================================================================
-- 3. Sample Slippers (6 styles across male, female, unisex; 1 out of stock)
-- ============================================================================

insert into public.slippers (
  name,
  slug,
  section,
  description,
  highlights,
  is_available,
  featured,
  sort_order
)
values
  (
    'Lagos Palm',
    'lagos-palm',
    'male',
    'Handcrafted wide-strap leather palm with a contoured footbed built for everyday Lagos wear and long campus walks.',
    array[
      'Full-grain vegetable-tanned leather upper',
      'Cushioned suede-lined footbed',
      'Grippy lightweight rubber sole'
    ],
    true,
    true,
    1
  ),
  (
    'Yaba Cross',
    'yaba-cross',
    'female',
    'Minimalist criss-cross leather slide sculpted for warm days between faculty lectures and evening outings.',
    array[
      'Soft rolled leather cross straps',
      'Breathable padded insole',
      'Low-profile everyday outsole'
    ],
    true,
    true,
    2
  ),
  (
    'Ikoyi Mule',
    'ikoyi-mule',
    'male',
    'Clean closed-toe suede and full-grain leather mule designed for effortless smart-casual campus dressing.',
    array[
      'Structured hand-stitched upper',
      'Soft interior leather lining',
      'Durable heel-cup sole'
    ],
    true,
    true,
    3
  ),
  (
    'UNILAG Slide',
    'unilag-slide',
    'unisex',
    'Lightweight contoured slip-on slide made for hostel runs, library sprints, and easy Couple Set pairing.',
    array[
      'Single-band quick slip-on fit',
      'Water-resistant leather finish',
      'Paired across Male and Female sections'
    ],
    true,
    true,
    4
  ),
  (
    'Lekki Strap',
    'lekki-strap',
    'female',
    'Refined double-strap leather sandal with soft lining and a flexible non-slip outsole for weekend wear.',
    array[
      'Twin tailored leather straps',
      'Cushioned arch support',
      'Flexible non-slip sole'
    ],
    true,
    false,
    5
  ),
  (
    'Akoka Weave',
    'akoka-weave',
    'unisex',
    'Hand-woven artisanal leather upper on a structured sole, currently resting between small-batch Lagos drops.',
    array[
      'Hand-braided leather vamp',
      'Structured leather welt',
      'Small-batch Lagos craftsmanship'
    ],
    false,
    false,
    6
  )
on conflict (slug) do nothing;

-- ============================================================================
-- 4. Slipper Gallery Images (/demo/<slug>-1.svg & /demo/<slug>-2.svg)
-- ============================================================================

with image_seed (slug, storage_path, url, is_cover, sort_order) as (
  values
    ('lagos-palm', 'demo/lagos-palm-1.svg', '/demo/lagos-palm-1.svg', true, 1),
    ('lagos-palm', 'demo/lagos-palm-2.svg', '/demo/lagos-palm-2.svg', false, 2),
    ('yaba-cross', 'demo/yaba-cross-1.svg', '/demo/yaba-cross-1.svg', true, 1),
    ('yaba-cross', 'demo/yaba-cross-2.svg', '/demo/yaba-cross-2.svg', false, 2),
    ('ikoyi-mule', 'demo/ikoyi-mule-1.svg', '/demo/ikoyi-mule-1.svg', true, 1),
    ('ikoyi-mule', 'demo/ikoyi-mule-2.svg', '/demo/ikoyi-mule-2.svg', false, 2),
    ('unilag-slide', 'demo/unilag-slide-1.svg', '/demo/unilag-slide-1.svg', true, 1),
    ('unilag-slide', 'demo/unilag-slide-2.svg', '/demo/unilag-slide-2.svg', false, 2),
    ('lekki-strap', 'demo/lekki-strap-1.svg', '/demo/lekki-strap-1.svg', true, 1),
    ('lekki-strap', 'demo/lekki-strap-2.svg', '/demo/lekki-strap-2.svg', false, 2),
    ('akoka-weave', 'demo/akoka-weave-1.svg', '/demo/akoka-weave-1.svg', true, 1),
    ('akoka-weave', 'demo/akoka-weave-2.svg', '/demo/akoka-weave-2.svg', false, 2)
)
insert into public.slipper_images (slipper_id, storage_path, url, is_cover, sort_order)
select s.id, v.storage_path, v.url, v.is_cover, v.sort_order
from image_seed v
join public.slippers s on s.slug = v.slug
where not exists (
  select 1
  from public.slipper_images si
  where si.slipper_id = s.id
    and si.storage_path = v.storage_path
);

-- ============================================================================
-- 5. Slipper <-> Colour Links (shared canonical shades for Couple Sets)
-- ============================================================================

with colour_links (slug, colour_name) as (
  values
    ('lagos-palm', 'Espresso'),
    ('lagos-palm', 'Saddle Brown'),
    ('lagos-palm', 'Onyx Black'),
    ('lagos-palm', 'Cognac'),
    ('yaba-cross', 'Cream'),
    ('yaba-cross', 'Espresso'),
    ('yaba-cross', 'Saddle Brown'),
    ('yaba-cross', 'Cognac'),
    ('ikoyi-mule', 'Espresso'),
    ('ikoyi-mule', 'Onyx Black'),
    ('ikoyi-mule', 'Olive Suede'),
    ('ikoyi-mule', 'Cognac'),
    ('unilag-slide', 'Espresso'),
    ('unilag-slide', 'Saddle Brown'),
    ('unilag-slide', 'Cream'),
    ('unilag-slide', 'Onyx Black'),
    ('unilag-slide', 'Olive Suede'),
    ('unilag-slide', 'Cognac'),
    ('lekki-strap', 'Cream'),
    ('lekki-strap', 'Saddle Brown'),
    ('lekki-strap', 'Olive Suede'),
    ('lekki-strap', 'Cognac'),
    ('akoka-weave', 'Espresso'),
    ('akoka-weave', 'Saddle Brown'),
    ('akoka-weave', 'Cream')
)
insert into public.slipper_colours (slipper_id, colour_id)
select s.id, c.id
from colour_links cl
join public.slippers s on s.slug = cl.slug
join public.colours c on c.name = cl.colour_name
on conflict (slipper_id, colour_id) do nothing;

-- ============================================================================
-- 6. Slipper Sizes (EU 37-46 across seeded styles)
-- ============================================================================

with size_seed (label, sort_order) as (
  values
    ('37', 1),
    ('38', 2),
    ('39', 3),
    ('40', 4),
    ('41', 5),
    ('42', 6),
    ('43', 7),
    ('44', 8),
    ('45', 9),
    ('46', 10)
),
seeded_slugs (slug) as (
  values
    ('lagos-palm'),
    ('yaba-cross'),
    ('ikoyi-mule'),
    ('unilag-slide'),
    ('lekki-strap'),
    ('akoka-weave')
)
insert into public.slipper_sizes (slipper_id, label, sort_order)
select s.id, sz.label, sz.sort_order
from seeded_slugs ss
join public.slippers s on s.slug = ss.slug
cross join size_seed sz
on conflict (slipper_id, label) do nothing;
