-- Atmosfere Living: complete database setup for a NEW Supabase project.
-- Paste this whole file into Supabase → SQL Editor and press Run, once.
-- It is the schema, the sample catalogue, then every update (0002–0012) in order.


-- ============================================================
-- supabase/migrations/0001_schema.sql
-- ============================================================

-- =====================================================================
-- Atmosfere Living — database schema
-- Run in Supabase SQL editor (or `supabase db push`).
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
do $$ begin
  create type user_role as enum ('customer', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('unpaid', 'paid', 'refunded', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type review_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type discount_type as enum ('percent', 'fixed');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  role user_role not null default 'customer',
  is_blocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admin check used by RLS. SECURITY DEFINER avoids recursive RLS on profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and not is_blocked
  );
$$;

-- True for requests from website users: the Data API connects as `authenticator` and switches
-- to anon/authenticated. False for the SQL editor and migrations, which may manage roles.
create or replace function public.is_end_user()
returns boolean
language sql
stable
as $$
  select session_user = 'authenticator' and coalesce(auth.role(), 'anon') <> 'service_role';
$$;

-- Create a profile row on sign-up (Google or email)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Non-admins may not change their own role / blocked flag
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_end_user() and not public.is_admin() then
    new.role := old.role;
    new.is_blocked := old.is_blocked;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_protect on public.profiles;
create trigger profiles_protect
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ---------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  category_id uuid references public.categories (id) on delete set null,
  price numeric(12, 2) not null check (price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  stock int not null default 0 check (stock >= 0),
  sku text unique,
  images text[] not null default '{}',
  materials text,
  dimensions text,
  care text,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_active_idx on public.products (is_active, created_at desc);

-- ---------------------------------------------------------------------
-- Customer data
-- ---------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text default 'Home',
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses (user_id);

create table if not exists public.wishlist (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------------------------------------------------------------------
-- Discounts / offers
-- ---------------------------------------------------------------------
create table if not exists public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  type discount_type not null default 'percent',
  value numeric(12, 2) not null check (value > 0),
  min_order_amount numeric(12, 2) not null default 0,
  max_discount_amount numeric(12, 2),
  usage_limit int,
  used_count int not null default 0,
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 10001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('AL' || nextval('public.order_number_seq')::text),
  user_id uuid references auth.users (id) on delete set null,
  email text,
  status order_status not null default 'pending',
  payment_status payment_status not null default 'unpaid',
  payment_method text not null default 'cod',
  payment_reference text,
  subtotal numeric(12, 2) not null,
  discount_code text,
  discount_amount numeric(12, 2) not null default 0,
  shipping_fee numeric(12, 2) not null default 0,
  total numeric(12, 2) not null,
  shipping_address jsonb not null,
  notes text,
  tracking_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  product_image text,
  unit_price numeric(12, 2) not null,
  quantity int not null check (quantity > 0)
);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------
-- Reviews
-- ---------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  author_name text,
  rating int not null check (rating between 1 and 5),
  title text,
  body text,
  status review_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
create index if not exists reviews_product_idx on public.reviews (product_id, status);

-- Non-admins can't self-approve
create or replace function public.protect_review_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_end_user() and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.status := 'pending';
      new.user_id := auth.uid();
    else
      new.status := 'pending'; -- edits go back to moderation
      new.user_id := old.user_id;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists reviews_protect on public.reviews;
create trigger reviews_protect
  before insert or update on public.reviews
  for each row execute function public.protect_review_status();

-- updated_at helpers
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end; $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

-- Public rating summary view
create or replace view public.product_ratings
with (security_invoker = true) as
  select product_id, round(avg(rating)::numeric, 1) as avg_rating, count(*)::int as review_count
  from public.reviews
  where status = 'approved'
  group by product_id;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.addresses enable row level security;
alter table public.wishlist enable row level security;
alter table public.discount_codes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

-- profiles
drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: update own or admin" on public.profiles;
create policy "profiles: update own or admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin());

-- categories
drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read" on public.categories for select using (true);
drop policy if exists "categories: admin write" on public.categories;
create policy "categories: admin write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- products
drop policy if exists "products: public read active" on public.products;
create policy "products: public read active" on public.products
  for select using (is_active or public.is_admin());
drop policy if exists "products: admin write" on public.products;
create policy "products: admin write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- addresses
drop policy if exists "addresses: own" on public.addresses;
create policy "addresses: own" on public.addresses
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

-- wishlist
drop policy if exists "wishlist: own" on public.wishlist;
create policy "wishlist: own" on public.wishlist
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- discount codes: admin only (customers validate via RPC)
drop policy if exists "discounts: admin" on public.discount_codes;
create policy "discounts: admin" on public.discount_codes
  for all using (public.is_admin()) with check (public.is_admin());

-- orders: read own; inserts happen via place_order(); admin manages
drop policy if exists "orders: read own or admin" on public.orders;
create policy "orders: read own or admin" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "orders: admin update" on public.orders;
create policy "orders: admin update" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "orders: admin delete" on public.orders;
create policy "orders: admin delete" on public.orders
  for delete using (public.is_admin());

drop policy if exists "order_items: read own or admin" on public.order_items;
create policy "order_items: read own or admin" on public.order_items
  for select using (
    public.is_admin() or exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- reviews
drop policy if exists "reviews: read approved, own, admin" on public.reviews;
create policy "reviews: read approved, own, admin" on public.reviews
  for select using (status = 'approved' or user_id = auth.uid() or public.is_admin());
drop policy if exists "reviews: insert own" on public.reviews;
create policy "reviews: insert own" on public.reviews
  for insert with check (auth.uid() is not null and user_id = auth.uid());
drop policy if exists "reviews: update own or admin" on public.reviews;
create policy "reviews: update own or admin" on public.reviews
  for update using (user_id = auth.uid() or public.is_admin());
drop policy if exists "reviews: delete own or admin" on public.reviews;
create policy "reviews: delete own or admin" on public.reviews
  for delete using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- RPC: validate a discount code against a subtotal
-- ---------------------------------------------------------------------
create or replace function public.validate_discount(p_code text, p_subtotal numeric)
returns table (code text, description text, discount_amount numeric, message text)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  d public.discount_codes;
  amt numeric;
begin
  select * into d from public.discount_codes
  where upper(discount_codes.code) = upper(trim(p_code));

  if not found or not d.is_active then
    return query select null::text, null::text, 0::numeric, 'This code is not valid.'; return;
  end if;
  if d.starts_at is not null and now() < d.starts_at then
    return query select null::text, null::text, 0::numeric, 'This code is not active yet.'; return;
  end if;
  if d.expires_at is not null and now() > d.expires_at then
    return query select null::text, null::text, 0::numeric, 'This code has expired.'; return;
  end if;
  if d.usage_limit is not null and d.used_count >= d.usage_limit then
    return query select null::text, null::text, 0::numeric, 'This code has reached its usage limit.'; return;
  end if;
  if p_subtotal < d.min_order_amount then
    return query select null::text, null::text, 0::numeric,
      'Minimum order of ₹' || to_char(d.min_order_amount, 'FM99,99,999') || ' required.'; return;
  end if;

  if d.type = 'percent' then
    amt := round(p_subtotal * d.value / 100, 2);
  else
    amt := d.value;
  end if;
  if d.max_discount_amount is not null then amt := least(amt, d.max_discount_amount); end if;
  amt := least(amt, p_subtotal);

  return query select d.code, d.description, amt, 'Code applied.';
end;
$$;

-- ---------------------------------------------------------------------
-- RPC: place an order. Prices, stock and discounts are computed
-- server-side so the client can never tamper with totals.
-- p_items: [{ "product_id": uuid, "quantity": int }]
-- ---------------------------------------------------------------------
create or replace function public.place_order(
  p_items jsonb,
  p_shipping_address jsonb,
  p_discount_code text default null,
  p_payment_method text default 'cod',
  p_notes text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_item jsonb;
  v_product public.products;
  v_qty int;
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_code text := null;
  v_shipping numeric := 0;
  v_order public.orders;
  v_disc record;
begin
  if v_user is null then
    raise exception 'You must be signed in to place an order.';
  end if;
  if exists (select 1 from public.profiles where id = v_user and is_blocked) then
    raise exception 'This account cannot place orders. Please contact support.';
  end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Your bag is empty.';
  end if;

  select email into v_email from auth.users where id = v_user;

  -- Pass 1: validate + compute subtotal (locks rows)
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, (v_item ->> 'quantity')::int);
    select * into v_product from public.products
      where id = (v_item ->> 'product_id')::uuid and is_active
      for update;
    if not found then
      raise exception 'A product in your bag is no longer available.';
    end if;
    if v_product.stock < v_qty then
      raise exception 'Only % left of "%".', v_product.stock, v_product.name;
    end if;
    v_subtotal := v_subtotal + v_product.price * v_qty;
  end loop;

  -- Discount
  if p_discount_code is not null and length(trim(p_discount_code)) > 0 then
    select * into v_disc from public.validate_discount(p_discount_code, v_subtotal);
    if v_disc.code is null then
      raise exception '%', v_disc.message;
    end if;
    v_discount := v_disc.discount_amount;
    v_code := v_disc.code;
    update public.discount_codes set used_count = used_count + 1 where code = v_code;
  end if;

  -- Complimentary shipping above ₹5,000, otherwise flat ₹250
  v_shipping := case when (v_subtotal - v_discount) >= 5000 then 0 else 250 end;

  insert into public.orders (
    user_id, email, payment_method, subtotal, discount_code, discount_amount,
    shipping_fee, total, shipping_address, notes
  ) values (
    v_user, v_email, coalesce(p_payment_method, 'cod'), v_subtotal, v_code, v_discount,
    v_shipping, v_subtotal - v_discount + v_shipping, p_shipping_address, p_notes
  ) returning * into v_order;

  -- Pass 2: items + stock
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, (v_item ->> 'quantity')::int);
    select * into v_product from public.products where id = (v_item ->> 'product_id')::uuid;
    insert into public.order_items (order_id, product_id, product_name, product_image, unit_price, quantity)
    values (v_order.id, v_product.id, v_product.name, v_product.images[1], v_product.price, v_qty);
    update public.products set stock = stock - v_qty where id = v_product.id;
  end loop;

  return v_order;
end;
$$;

grant execute on function public.validate_discount(text, numeric) to anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb, text, text, text) to authenticated;

-- Customer can cancel their own order while it is still pending
create or replace function public.cancel_my_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id and user_id = auth.uid() for update;
  if not found then raise exception 'Order not found.'; end if;
  if v_order.status not in ('pending', 'confirmed') then
    raise exception 'This order can no longer be cancelled.';
  end if;
  update public.orders set status = 'cancelled' where id = p_order_id;
end;
$$;
grant execute on function public.cancel_my_order(uuid) to authenticated;

-- Restock whenever an order moves into "cancelled" (customer or admin)
create or replace function public.restock_on_cancel()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'A cancelled order cannot be reopened. Ask the customer to place a new order.';
  end if;
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.products p set stock = p.stock + oi.quantity
      from public.order_items oi where oi.order_id = new.id and oi.product_id = p.id;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_restock on public.orders;
create trigger orders_restock before update of status on public.orders
  for each row execute function public.restock_on_cancel();

-- ---------------------------------------------------------------------
-- Storage bucket for product images (public read, admin write)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product-images: public read" on storage.objects;
create policy "product-images: public read" on storage.objects
  for select using (bucket_id = 'product-images');
drop policy if exists "product-images: admin insert" on storage.objects;
create policy "product-images: admin insert" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "product-images: admin update" on storage.objects;
create policy "product-images: admin update" on storage.objects
  for update using (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "product-images: admin delete" on storage.objects;
create policy "product-images: admin delete" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin());


-- ============================================================
-- supabase/seed.sql
-- ============================================================

-- =====================================================================
-- Atmosfere Living — sample catalogue. Safe to re-run.
-- =====================================================================
insert into public.categories (name, slug, description, image_url, sort_order) values
  ('Furniture', 'furniture', 'Sculpted seating, tables and storage made to last.', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7', 1),
  ('Lighting', 'lighting', 'Pendants, lamps and sconces that set the mood.', 'https://images.unsplash.com/photo-1615529182904-14819c35db37', 2),
  ('Decor', 'decor', 'Vessels, candles and objects for the considered shelf.', 'https://images.unsplash.com/photo-1532372320572-cda25653a26d', 3),
  ('Textiles', 'textiles', 'Cushions, throws and rugs in natural fibres.', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af', 4),
  ('Wall Art', 'wall-art', 'Frames, prints and gallery sets for every wall.', 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38', 5)
on conflict (slug) do update set description = excluded.description, image_url = excluded.image_url, sort_order = excluded.sort_order;

with c as (select id, slug from public.categories)
insert into public.products (name, slug, short_description, description, category_id, price, compare_at_price, stock, sku, images, materials, dimensions, care, is_featured) values
  ('Verdant Velvet Sofa', 'verdant-velvet-sofa', 'A deep three-seater in emerald cotton velvet.',
   'Generous proportions, a tight back and softly tapered oak legs. The Verdant sofa is built on a kiln-dried hardwood frame with high-resilience foam wrapped in feather down for a seat that holds its shape for years.',
   (select id from c where slug='furniture'), 84900, 96000, 6, 'AL-FUR-001',
   array['https://images.unsplash.com/photo-1555041469-a586c61ea9bc','https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e'],
   'Cotton velvet, solid oak, hardwood frame', 'W 214 × D 92 × H 78 cm', 'Vacuum gently. Spot clean with a damp cloth.', true),
  ('Saffron Lounge Chair', 'saffron-lounge-chair', 'A sculpted armchair in mustard bouclé.',
   'Low, wide and quietly glamorous. Upholstered in a textured bouclé with a sweeping curved back that cradles you.',
   (select id from c where slug='furniture'), 32500, null, 10, 'AL-FUR-002',
   array['https://images.unsplash.com/photo-1616627547584-bf28cee262db','https://images.unsplash.com/photo-1586023492125-27b2c045efd7'],
   'Bouclé, beech wood', 'W 78 × D 80 × H 74 cm', 'Brush lightly; avoid direct sunlight.', true),
  ('Ivory Tufted Armchair', 'ivory-tufted-armchair', 'Button-tufted wingback in ivory linen blend.',
   'A modern take on the wingback — crisp ivory upholstery, hand-tufted buttons and slender turned legs.',
   (select id from c where slug='furniture'), 27900, 31500, 8, 'AL-FUR-003',
   array['https://images.unsplash.com/photo-1567538096630-e0c55bd6374c'],
   'Linen blend, mango wood', 'W 72 × D 76 × H 98 cm', 'Professional clean recommended.', false),
  ('Terracotta Modular Sofa', 'terracotta-modular-sofa', 'Low-slung modular sofa in burnt-orange weave.',
   'Arrange it as a three-seater or split it into a pair of lounge seats. Woven upholstery in a warm terracotta that ages beautifully.',
   (select id from c where slug='furniture'), 112000, null, 3, 'AL-FUR-004',
   array['https://images.unsplash.com/photo-1567016432779-094069958ea5'],
   'Woven polyester-linen, pine frame', 'W 240 × D 98 × H 70 cm', 'Removable covers, dry clean.', true),
  ('Ash Counter Stool', 'ash-counter-stool', 'A pared-back stool in whitewashed ash.',
   'Joinery-led and refreshingly simple: four splayed legs, a footrest rail and a softly dished seat.',
   (select id from c where slug='furniture'), 8900, null, 24, 'AL-FUR-005',
   array['https://images.unsplash.com/photo-1503602642458-232111445657'],
   'Solid ash', 'Ø 34 × H 65 cm', 'Wipe with a dry cloth.', false),
  ('Shell Dining Chair', 'shell-dining-chair', 'Moulded shell seat on a wire-and-oak base.',
   'A mid-century silhouette for the dining table or the desk, with a moulded seat that is easy to live with.',
   (select id from c where slug='furniture'), 7400, 8200, 30, 'AL-FUR-006',
   array['https://images.unsplash.com/photo-1581539250439-c96689b516dd','https://images.unsplash.com/photo-1592078615290-033ee584e267'],
   'Polypropylene, steel, beech', 'W 46 × D 54 × H 81 cm', 'Wipe clean.', false),
  ('Linen Bench with Cushions', 'linen-bench-with-cushions', 'Leather-strap bench dressed in linen cushions.',
   'An entryway or bed-end bench with a woven leather seat — styled with three of our linen cushions.',
   (select id from c where slug='furniture'), 21500, null, 7, 'AL-FUR-007',
   array['https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b'],
   'Teak, vegetable-tanned leather, linen', 'W 120 × D 40 × H 45 cm', 'Condition leather twice a year.', false),

  ('Lagoon Pendant', 'lagoon-pendant', 'A spun-metal dome pendant in matte white.',
   'Clean lines and a warm downlight. The Lagoon pendant is spun from a single sheet of aluminium and finished in a soft matte enamel.',
   (select id from c where slug='lighting'), 6900, null, 20, 'AL-LGT-001',
   array['https://images.unsplash.com/photo-1513506003901-1e6a229e2d15'],
   'Spun aluminium, fabric cord', 'Ø 30 × H 22 cm, 150 cm drop', 'Dust with a soft cloth. E27 bulb.', true),
  ('Copper Dome Pendant Trio', 'copper-dome-pendant-trio', 'Three polished-copper domes on a shared canopy.',
   'A statement over the dining table — three hand-polished copper domes hung at staggered heights.',
   (select id from c where slug='lighting'), 18500, 21000, 9, 'AL-LGT-002',
   array['https://images.unsplash.com/photo-1540932239986-30128078f3c5','https://images.unsplash.com/photo-1615529182904-14819c35db37'],
   'Copper, steel', 'Each Ø 25 cm, canopy 90 cm', 'Polish with a dry cloth.', true),
  ('Atelier Task Lamp', 'atelier-task-lamp', 'An articulated desk lamp in graphite.',
   'Adjustable at every joint, weighted at the base and finished in a graphite powder-coat.',
   (select id from c where slug='lighting'), 5400, null, 18, 'AL-LGT-003',
   array['https://images.unsplash.com/photo-1507473885765-e6ed057f782c'],
   'Powder-coated steel', 'H 52 cm (adjustable)', 'Wipe clean. E14 bulb.', false),

  ('Alba Stoneware Vase', 'alba-stoneware-vase', 'A wide-shouldered vase in chalk-white glaze.',
   'Hand-thrown in Khurja and finished in a satin chalk glaze. Beautiful empty, better with dried stems.',
   (select id from c where slug='decor'), 3200, null, 40, 'AL-DEC-001',
   array['https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c'],
   'Stoneware', 'Ø 18 × H 26 cm', 'Hand wash only.', true),
  ('Mist Vessel Set', 'mist-vessel-set', 'Two tall vessels in a soft graphite glaze.',
   'A pair of slender bottle vases in complementary heights, designed to be styled together.',
   (select id from c where slug='decor'), 4600, 5200, 25, 'AL-DEC-002',
   array['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261'],
   'Ceramic', 'H 32 cm & H 24 cm', 'Hand wash only.', false),
  ('Sand & Stone Planter Duo', 'sand-stone-planter-duo', 'Two ceramic planters with a raw clay base.',
   'Half-dipped glaze over raw terracotta, with drainage holes and matching saucers.',
   (select id from c where slug='decor'), 2800, null, 32, 'AL-DEC-003',
   array['https://images.unsplash.com/photo-1610701596007-11502861dcfa'],
   'Terracotta, glaze', 'Ø 16 cm & Ø 12 cm', 'Wipe clean.', false),
  ('Ember Hand-poured Candle', 'ember-hand-poured-candle', 'Soy wax candle with notes of oud and amber.',
   'Hand-poured in small batches into a smoked-glass vessel. Approx. 50 hours of burn time.',
   (select id from c where slug='decor'), 1450, null, 80, 'AL-DEC-004',
   array['https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6'],
   'Soy wax, cotton wick, glass', '300 g', 'Trim wick to 5 mm before each burn.', true),
  ('Floating Oak Shelf', 'floating-oak-shelf', 'A slim wall shelf with concealed brackets.',
   'One solid oak plank, no visible fixings. Made to hold books, plants and the things you love.',
   (select id from c where slug='decor'), 3900, null, 22, 'AL-DEC-005',
   array['https://images.unsplash.com/photo-1594026112284-02bb6f3352fe'],
   'Solid oak', 'W 80 × D 20 × H 3 cm', 'Oil once a year.', false),

  ('Marigold Linen Cushion', 'marigold-linen-cushion', 'Stonewashed linen cushion with feather insert.',
   'Pure European linen, stonewashed for softness, with a hidden zip and a duck-feather inner.',
   (select id from c where slug='textiles'), 1900, null, 60, 'AL-TEX-001',
   array['https://images.unsplash.com/photo-1584100936595-c0654b55a2e2'],
   'Linen, duck feather', '50 × 50 cm', 'Cover machine washable at 30°.', false),
  ('Handwoven Jute Rug', 'handwoven-jute-rug', 'Flat-woven jute rug with a bound edge.',
   'Woven by hand in Bhadohi from natural jute — durable, grounding and quietly textural.',
   (select id from c where slug='textiles'), 12500, 14900, 12, 'AL-TEX-002',
   array['https://images.unsplash.com/photo-1600166898405-da9535204843'],
   'Natural jute, cotton binding', '170 × 240 cm', 'Vacuum regularly; spot clean.', true),

  ('Console Frame Set', 'console-frame-set', 'Three oak frames to lean or hang.',
   'A curated set of three solid-oak frames with museum-grade mounts — styled on a console or hung as a trio.',
   (select id from c where slug='wall-art'), 5600, null, 15, 'AL-ART-001',
   array['https://images.unsplash.com/photo-1618220048045-10a6dbdf83e0'],
   'Oak, glass, acid-free mount', 'A3, A4, A5', 'Dust with a soft cloth.', false),
  ('Curated Gallery Wall', 'curated-gallery-wall', 'A nine-piece gallery wall, ready to hang.',
   'Prints, frames and a paper hanging template — everything you need for a balanced gallery wall in an afternoon.',
   (select id from c where slug='wall-art'), 14800, 16500, 6, 'AL-ART-002',
   array['https://images.unsplash.com/photo-1513519245088-0e12902e5a38'],
   'Archival prints, black ash frames', 'Approx. 180 × 120 cm arrangement', 'Keep out of direct sunlight.', true)
on conflict (slug) do nothing;

insert into public.discount_codes (code, description, type, value, min_order_amount, max_discount_amount, usage_limit) values
  ('WELCOME10', '10% off your first order', 'percent', 10, 2000, 5000, null),
  ('LIVING1500', '₹1,500 off orders above ₹15,000', 'fixed', 1500, 15000, null, 500)
on conflict (code) do nothing;

-- ---------------------------------------------------------------------
-- Make yourself an admin (run after first signing in with Google):
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- ---------------------------------------------------------------------


-- ============================================================
-- supabase/migrations/0002_allow_sql_editor_role_changes.sql
-- ============================================================

-- Fix: role/review guards also blocked the SQL editor (no end-user JWT), so
-- `update profiles set role = 'admin'` was silently reverted. Website users stay restricted.

create or replace function public.is_end_user()
returns boolean
language sql
stable
as $$
  select coalesce(auth.role(), '') in ('anon', 'authenticated');
$$;

create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_end_user() and not public.is_admin() then
    new.role := old.role;
    new.is_blocked := old.is_blocked;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.protect_review_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_end_user() and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.status := 'pending';
      new.user_id := auth.uid();
    else
      new.status := 'pending';
      new.user_id := old.user_id;
    end if;
  end if;
  return new;
end;
$$;

-- Make the Atmosfere marketing account an admin
update public.profiles set role = 'admin' where email = 'marketing@atmosfere.in';

select email, role from public.profiles where email = 'marketing@atmosfere.in';


-- ============================================================
-- supabase/migrations/0003_end_user_check_by_session.sql
-- ============================================================

-- Fix 0002: auth.role() was set inside the Supabase SQL editor too, so the editor still
-- counted as a website user. Website (Data API) requests always connect as `authenticator`.

create or replace function public.is_end_user()
returns boolean
language sql
stable
as $$
  select session_user = 'authenticator' and coalesce(auth.role(), 'anon') <> 'service_role';
$$;

-- Make the Atmosfere marketing account an admin
update public.profiles set role = 'admin' where email = 'marketing@atmosfere.in';

-- Check: role should now be 'admin'. The last two columns help diagnose if it isn't.
select email, role, session_user as connected_as, public.is_end_user() as treated_as_website_user
from public.profiles
where email = 'marketing@atmosfere.in';


-- ============================================================
-- supabase/migrations/0004_variations_coming_soon.sql
-- ============================================================

-- 1. Per-product variations (e.g. Polish, Fabric, Wood, Shade).
-- products.options:     [{"name":"Polish","values":[{"label":"Natural","price":0},{"label":"Walnut","price":1500}]}]
-- order_items.options:  {"Polish":"Walnut","Fabric":"Jacquard"}  (what the customer chose)
-- A value's "price" is added to the product's base price (0 = same price).

alter table public.products add column if not exists options jsonb not null default '[]'::jsonb;
alter table public.order_items add column if not exists options jsonb not null default '{}'::jsonb;

-- 2. "Coming soon": shown in the store with no price and no Add to bag, until the price is set.
alter table public.products add column if not exists is_coming_soon boolean not null default false;

-- 3. Demo/sample products are marked so real products always list first, and demo ones can be hidden in one go.
alter table public.products add column if not exists is_demo boolean not null default false;
update public.products set is_demo = true where images[1] like 'https://images.unsplash.com/%';

-- Unit price for a product with the chosen options. Raises if a choice is missing or invalid.
create or replace function public.priced_with_options(p_product public.products, p_chosen jsonb)
returns numeric
language plpgsql
stable
set search_path = public
as $$
declare
  v_opt jsonb;
  v_pick text;
  v_val jsonb;
  v_price numeric := p_product.price;
  v_found boolean;
begin
  for v_opt in select * from jsonb_array_elements(coalesce(p_product.options, '[]'::jsonb)) loop
    if jsonb_array_length(coalesce(v_opt -> 'values', '[]'::jsonb)) = 0 then
      continue;
    end if;
    v_pick := coalesce(p_chosen, '{}'::jsonb) ->> (v_opt ->> 'name');
    if v_pick is null then
      raise exception 'Please choose a % for "%".', lower(v_opt ->> 'name'), p_product.name;
    end if;
    v_found := false;
    for v_val in select * from jsonb_array_elements(v_opt -> 'values') loop
      if v_val ->> 'label' = v_pick then
        v_price := v_price + coalesce((v_val ->> 'price')::numeric, 0);
        v_found := true;
      end if;
    end loop;
    if not v_found then
      raise exception '"%" is no longer offered for "%". Please update your bag.', v_pick, p_product.name;
    end if;
  end loop;
  return v_price;
end;
$$;

create or replace function public.place_order(
  p_items jsonb,
  p_shipping_address jsonb,
  p_discount_code text default null,
  p_payment_method text default 'cod',
  p_notes text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_item jsonb;
  v_product public.products;
  v_qty int;
  v_unit numeric;
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_code text := null;
  v_shipping numeric := 0;
  v_order public.orders;
  v_disc record;
begin
  if v_user is null then
    raise exception 'You must be signed in to place an order.';
  end if;
  if exists (select 1 from public.profiles where id = v_user and is_blocked) then
    raise exception 'This account cannot place orders. Please contact support.';
  end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Your bag is empty.';
  end if;

  select email into v_email from auth.users where id = v_user;

  -- Pass 1: validate + compute subtotal (locks rows). Stock is checked per product across all lines.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, (v_item ->> 'quantity')::int);
    select * into v_product from public.products
      where id = (v_item ->> 'product_id')::uuid and is_active
      for update;
    if not found then
      raise exception 'A product in your bag is no longer available.';
    end if;
    if v_product.is_coming_soon then
      raise exception '"%" is coming soon and cannot be ordered yet.', v_product.name;
    end if;
    if v_product.stock < (
      select coalesce(sum(greatest(1, (x ->> 'quantity')::int)), 0)
      from jsonb_array_elements(p_items) x
      where (x ->> 'product_id')::uuid = v_product.id
    ) then
      raise exception 'Only % left of "%".', v_product.stock, v_product.name;
    end if;
    v_subtotal := v_subtotal + public.priced_with_options(v_product, v_item -> 'options') * v_qty;
  end loop;

  -- Discount
  if p_discount_code is not null and length(trim(p_discount_code)) > 0 then
    select * into v_disc from public.validate_discount(p_discount_code, v_subtotal);
    if v_disc.code is null then
      raise exception '%', v_disc.message;
    end if;
    v_discount := v_disc.discount_amount;
    v_code := v_disc.code;
    update public.discount_codes set used_count = used_count + 1 where code = v_code;
  end if;

  -- Complimentary shipping above ₹5,000, otherwise flat ₹250
  v_shipping := case when (v_subtotal - v_discount) >= 5000 then 0 else 250 end;

  insert into public.orders (
    user_id, email, payment_method, subtotal, discount_code, discount_amount,
    shipping_fee, total, shipping_address, notes
  ) values (
    v_user, v_email, coalesce(p_payment_method, 'cod'), v_subtotal, v_code, v_discount,
    v_shipping, v_subtotal - v_discount + v_shipping, p_shipping_address, p_notes
  ) returning * into v_order;

  -- Pass 2: items + stock
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, (v_item ->> 'quantity')::int);
    select * into v_product from public.products where id = (v_item ->> 'product_id')::uuid;
    v_unit := public.priced_with_options(v_product, v_item -> 'options');
    insert into public.order_items (order_id, product_id, product_name, product_image, unit_price, quantity, options)
    values (
      v_order.id, v_product.id, v_product.name, v_product.images[1], v_unit, v_qty,
      case when jsonb_typeof(v_item -> 'options') = 'object' then v_item -> 'options' else '{}'::jsonb end
    );
    update public.products set stock = stock - v_qty where id = v_product.id;
  end loop;

  return v_order;
end;
$$;


-- ============================================================
-- supabase/migrations/0005_launch_products.sql
-- ============================================================

-- Atmosfere Living launch pieces (from the furniture detail drawings, AT/FD).
-- Listed as "Coming soon" until prices are set in Admin → Products.
-- Safe to run again: existing rows (matched by slug) are updated, not duplicated.

with furniture as (select id from public.categories where slug = 'furniture'),
wood   as (select '{"name":"Wood","values":[{"label":"Teak","price":0},{"label":"Mango","price":0},{"label":"Acacia","price":0}]}'::jsonb as o),
polish as (select '{"name":"Polish","values":[{"label":"Natural","price":0},{"label":"Walnut","price":0},{"label":"Black","price":0}]}'::jsonb as o),
sheen  as (select '{"name":"Finish","values":[{"label":"Matte","price":0},{"label":"Gloss","price":0}]}'::jsonb as o),
fabric as (select '{"name":"Fabric","values":[{"label":"Suede","price":0},{"label":"Jacquard","price":0}]}'::jsonb as o)
insert into public.products (
  name, slug, sku, short_description, description, category_id, price, stock, images,
  materials, dimensions, care, options, is_active, is_featured, is_coming_soon, is_demo
)
select * from (values
  (
    'Cane Armchair', 'cane-armchair', 'AT-FD-AC-02',
    'A rounded solid-wood armchair with hand-woven cane panels and an upholstered seat.',
    'A compact lounge armchair with a curved solid-wood frame that wraps around the seat. Hand-woven cane panels sit inside the arms and back, and a deep upholstered cushion makes it an easy chair for reading corners, bedrooms and living rooms. Made to order in your choice of wood, polish and fabric.',
    (select id from furniture), 0::numeric, 0, array['/products/cane-armchair-1.jpg'],
    'Solid wood frame; hand-woven cane; upholstered seat',
    'W 66 × D 60 × H 64 cm',
    'Dust with a soft dry cloth. Keep away from direct sunlight and moisture. Vacuum the fabric gently.',
    jsonb_build_array((select o from wood), (select o from polish), (select o from sheen), (select o from fabric)),
    true, true, true, false
  ),
  (
    'Cane Chaise Lounge', 'cane-chaise-lounge', 'AT-FD-CL-01',
    'A sculpted solid-wood chaise lounge with a hand-woven cane seat.',
    'A full-length lounger shaped from solid wood, with flowing side panels that follow the body from headrest to footrest. The seat is hand-woven cane, which stays cool and breathes. A statement piece for a living room, verandah or bedroom corner. Made to order in your choice of wood, polish and finish.',
    (select id from furniture), 0::numeric, 0, array['/products/chaise-lounge-1.jpg'],
    'Solid wood; hand-woven cane',
    'L 183 × W 75 × H 76 cm',
    'Dust with a soft dry cloth. Keep away from direct sunlight and moisture. Avoid sharp objects on the cane.',
    jsonb_build_array((select o from wood), (select o from polish), (select o from sheen)),
    true, true, true, false
  ),
  (
    'Cane Side Table', 'cane-side-table', 'AT-FD-ST-03',
    'A C-shaped solid-wood side table with a cane panel and a magazine shelf.',
    'A side table with a cantilevered C-shaped frame, so the top slides over the arm or seat of a sofa. A hand-woven cane panel and a low shelf hold books, magazines or a tablet. Made to order in your choice of wood, polish and finish.',
    (select id from furniture), 0::numeric, 0, array[]::text[],
    'Solid wood; hand-woven cane',
    'W 45 × D 68 × H 56 cm (top 55 × 45 cm)',
    'Dust with a soft dry cloth. Use coasters for hot or wet items. Keep away from direct sunlight.',
    jsonb_build_array((select o from wood), (select o from polish), (select o from sheen)),
    true, true, true, false
  )
) as v (
  name, slug, sku, short_description, description, category_id, price, stock, images,
  materials, dimensions, care, options, is_active, is_featured, is_coming_soon, is_demo
)
on conflict (slug) do update set
  name = excluded.name,
  sku = excluded.sku,
  short_description = excluded.short_description,
  description = excluded.description,
  category_id = excluded.category_id,
  images = excluded.images,
  materials = excluded.materials,
  dimensions = excluded.dimensions,
  care = excluded.care,
  options = excluded.options,
  is_featured = excluded.is_featured;


-- ============================================================
-- supabase/migrations/0006_delivery_time_and_launch_prices.sql
-- ============================================================

-- 1. Per-product delivery time, shown on the product page (blank = the store default).
alter table public.products add column if not exists delivery_time text;

-- 2. Launch pieces go on sale. Prices and stock are provisional and can be changed in Admin → Products.
update public.products set
  is_coming_soon = false,
  stock = 10,
  delivery_time = 'Made to order. Dispatched in 3–4 weeks.',
  price = case slug
    when 'cane-armchair' then 4800
    when 'cane-chaise-lounge' then 4900
    when 'cane-side-table' then 4200
  end
where slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table');


-- ============================================================
-- supabase/migrations/0007_default_delivery_for_launch_pieces.sql
-- ============================================================

-- Launch pieces use the store default delivery time.
update public.products set delivery_time = null
where slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table');


-- ============================================================
-- supabase/migrations/0008_shop_by_vibe.sql
-- ============================================================

-- Shop by Vibe: styled corners whose pieces can be bought together or one by one.
-- Safe to run again.

-- 1. Corners and the products placed in them -----------------------------------------
create table if not exists public.vibe_corners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text,
  story text,
  image text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- x / y: where the dot sits on the corner image, in % from the top-left.
-- default_options: the variations shown in the image, e.g. {"Polish":"Natural"}.
create table if not exists public.vibe_corner_items (
  id uuid primary key default gen_random_uuid(),
  corner_id uuid not null references public.vibe_corners (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  x numeric(5, 2) not null check (x between 0 and 100),
  y numeric(5, 2) not null check (y between 0 and 100),
  default_options jsonb not null default '{}'::jsonb,
  sort_order int not null default 0
);
create index if not exists vibe_corner_items_corner_idx on public.vibe_corner_items (corner_id);
create index if not exists vibe_corner_items_product_idx on public.vibe_corner_items (product_id);

alter table public.vibe_corners enable row level security;
alter table public.vibe_corner_items enable row level security;

drop policy if exists "vibe_corners: public read active" on public.vibe_corners;
create policy "vibe_corners: public read active" on public.vibe_corners
  for select using (is_active or public.is_admin());
drop policy if exists "vibe_corners: admin write" on public.vibe_corners;
create policy "vibe_corners: admin write" on public.vibe_corners
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "vibe_corner_items: public read" on public.vibe_corner_items;
create policy "vibe_corner_items: public read" on public.vibe_corner_items
  for select using (exists (select 1 from public.vibe_corners c where c.id = corner_id and (c.is_active or public.is_admin())));
drop policy if exists "vibe_corner_items: admin write" on public.vibe_corner_items;
create policy "vibe_corner_items: admin write" on public.vibe_corner_items
  for all using (public.is_admin()) with check (public.is_admin());

-- 2. Colour swatches for the launch pieces' variations -----------------------------------
-- A choice can carry "swatch" (a colour) and/or "image" (a texture photo); both are optional.
with wood as (select '{"name":"Wood","values":[{"label":"Teak","price":0,"swatch":"#A8733F"},{"label":"Mango","price":0,"swatch":"#C9A46C"},{"label":"Acacia","price":0,"swatch":"#7E5232"}]}'::jsonb as o),
polish as (select '{"name":"Polish","values":[{"label":"Natural","price":0,"swatch":"#D2A673"},{"label":"Walnut","price":0,"swatch":"#5E3B24"},{"label":"Black","price":0,"swatch":"#22201D"}]}'::jsonb as o),
sheen as (select '{"name":"Finish","values":[{"label":"Matte","price":0},{"label":"Gloss","price":0}]}'::jsonb as o),
fabric as (select '{"name":"Fabric","values":[{"label":"Suede","price":0,"swatch":"#B49A7E"},{"label":"Jacquard","price":0,"swatch":"#7D8FA3"}]}'::jsonb as o)
update public.products p set options = case p.slug
  when 'cane-armchair' then jsonb_build_array((select o from wood), (select o from polish), (select o from sheen), (select o from fabric))
  else jsonb_build_array((select o from wood), (select o from polish), (select o from sheen))
end
where p.slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table');

-- 3. Demo corners: the chaise lounge styled four ways --------------------------------
insert into public.vibe_corners (name, slug, tagline, story, image, sort_order) values
  ('Bohemian', 'bohemian', 'Earthy, layered and sun-warmed.',
   'Terracotta walls, a woven pendant glow and textiles collected over years. The cane chaise sits at the heart of it — a slow corner for long afternoons.',
   '/vibes/bohemian.jpg', 1),
  ('Modern Minimal', 'modern-minimal', 'Quiet lines, warm light, nothing extra.',
   'A calm palette of bone and black lets the sculpted wood of the chaise do the talking. One lamp, one print, room to breathe.',
   '/vibes/modern-minimal.jpg', 2),
  ('Maximalist', 'maximalist', 'Rich colour, bold pattern, more is more.',
   'Deep green walls, gallery-hung art and jewel-toned textiles. The chaise grounds the drama with honest wood and cane.',
   '/vibes/maximalist.jpg', 3),
  ('Coastal', 'coastal', 'Breezy blues and sand-washed texture.',
   'Sea light, striped linen and natural fibres. The chaise becomes a lounger by the window, made for slow mornings.',
   '/vibes/coastal.jpg', 4)
on conflict (slug) do update set
  name = excluded.name, tagline = excluded.tagline, story = excluded.story, image = excluded.image, sort_order = excluded.sort_order;

-- Dots: the chaise is the real launch piece; the rest are demo products until the real ones are added.
delete from public.vibe_corner_items where corner_id in (select id from public.vibe_corners where slug in ('bohemian', 'modern-minimal', 'maximalist', 'coastal'));
insert into public.vibe_corner_items (corner_id, product_id, x, y, default_options, sort_order)
select c.id, p.id, v.x, v.y, v.opts::jsonb, v.ord
from (values
  ('bohemian', 'cane-chaise-lounge', 48, 79, '{"Wood":"Teak","Polish":"Natural","Finish":"Matte"}', 1),
  ('bohemian', 'atelier-task-lamp', 29, 21, '{}', 2),
  ('bohemian', 'curated-gallery-wall', 55, 27, '{}', 3),
  ('bohemian', 'marigold-linen-cushion', 46, 66, '{}', 4),
  ('bohemian', 'ember-hand-poured-candle', 20, 67, '{}', 5),
  ('bohemian', 'handwoven-jute-rug', 34, 94, '{}', 6),

  ('modern-minimal', 'cane-chaise-lounge', 42, 79, '{"Wood":"Teak","Polish":"Natural","Finish":"Matte"}', 1),
  ('modern-minimal', 'atelier-task-lamp', 15, 28, '{}', 2),
  ('modern-minimal', 'console-frame-set', 31, 29, '{}', 3),
  ('modern-minimal', 'marigold-linen-cushion', 40, 67, '{}', 4),
  ('modern-minimal', 'ember-hand-poured-candle', 15, 67, '{}', 5),
  ('modern-minimal', 'handwoven-jute-rug', 24, 94, '{}', 6),

  ('maximalist', 'cane-chaise-lounge', 43, 79, '{"Wood":"Teak","Polish":"Natural","Finish":"Gloss"}', 1),
  ('maximalist', 'atelier-task-lamp', 16, 19, '{}', 2),
  ('maximalist', 'curated-gallery-wall', 45, 21, '{}', 3),
  ('maximalist', 'marigold-linen-cushion', 47, 58, '{}', 4),
  ('maximalist', 'ember-hand-poured-candle', 15, 60, '{}', 5),
  ('maximalist', 'handwoven-jute-rug', 24, 94, '{}', 6),

  ('coastal', 'cane-chaise-lounge', 42, 79, '{"Wood":"Teak","Polish":"Natural","Finish":"Matte"}', 1),
  ('coastal', 'atelier-task-lamp', 19, 27, '{}', 2),
  ('coastal', 'console-frame-set', 47, 26, '{}', 3),
  ('coastal', 'marigold-linen-cushion', 45, 64, '{}', 4),
  ('coastal', 'handwoven-jute-rug', 20, 89, '{}', 5)
) as v (corner_slug, product_slug, x, y, opts, ord)
join public.vibe_corners c on c.slug = v.corner_slug
join public.products p on p.slug = v.product_slug;


-- ============================================================
-- supabase/migrations/0009_side_table_placeholder_photo.sql
-- ============================================================

-- Placeholder photo for the Cane Side Table until the real one arrives.
update public.products set images = array['/products/side-table-1.jpg'] where slug = 'cane-side-table';


-- ============================================================
-- supabase/migrations/0010_product_galleries.sql
-- ============================================================

-- More photos per product: extra views, styled rooms and the dimension drawings.
update public.products set images = array[
  '/products/chaise-lounge-1.jpg', '/products/chaise-lounge-2.jpg', '/vibes/modern-minimal.jpg', '/vibes/bohemian.jpg', '/products/chaise-lounge-drawing.jpg'
] where slug = 'cane-chaise-lounge';

update public.products set images = array[
  '/products/cane-armchair-1.jpg', '/products/cane-armchair-2.jpg', '/products/cane-armchair-drawing.jpg'
] where slug = 'cane-armchair';

update public.products set images = array[
  '/products/side-table-1.jpg', '/products/cane-side-table-drawing.jpg'
] where slug = 'cane-side-table';


-- ============================================================
-- supabase/migrations/0011_side_table_photo.sql
-- ============================================================

-- Real photo for the side table card (Pexels, free licence) until the product photo arrives.
update public.products set images = array['https://images.pexels.com/photos/5598305/pexels-photo-5598305.jpeg'] where slug = 'cane-side-table';


-- ============================================================
-- supabase/migrations/0012_acacia_only_and_cleaning.sql
-- ============================================================

-- Launch pieces are made in acacia only for now: the Wood variation keeps a single choice (Acacia),
-- which the product page states instead of offering a choice. Also adds the cleaning steps.
-- Safe to run again.

update public.products p
set options = (
  select jsonb_agg(
    case when o ->> 'name' = 'Wood'
      then '{"name":"Wood","values":[{"label":"Acacia","price":0}]}'::jsonb
      else o
    end
    order by ord
  )
  from jsonb_array_elements(p.options) with ordinality as t (o, ord)
)
where p.slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table')
  and jsonb_typeof(p.options) = 'array';

update public.products
set care = concat_ws(E'\n',
  'Dust weekly with a soft, dry cloth or a soft brush along the weave.',
  'For marks on the wood, wipe with a slightly damp cloth and dry straight away.',
  'Clean the cane with a barely damp cloth; never soak it.',
  'Keep away from direct sunlight, heat and standing water.',
  case slug
    when 'cane-armchair' then 'Vacuum the seat fabric gently and blot spills at once with a dry cloth.'
    when 'cane-side-table' then 'Use coasters under hot or wet items.'
  end
)
where slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table');

update public.products
set materials = replace(materials, 'Solid wood', 'Solid acacia wood')
where slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table')
  and materials not like '%acacia%';


-- ============================================================
-- supabase/migrations/0013_table_access_for_new_projects.sql
-- ============================================================

-- New Supabase projects no longer open tables in `public` to the site automatically,
-- so every read failed with "permission denied". This gives the site's two roles
-- (anon = visitor, authenticated = signed-in) access to the tables. What each can actually
-- see or change is still decided by the row-level security rules on every table.
-- Safe to run again.

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Tables added later get the same access.
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;
