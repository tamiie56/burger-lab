-- Burger Lab database. Run this whole file once in Supabase > SQL Editor, then run seed.sql.

create table if not exists admins (email text primary key);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create table if not exists categories (
  id text primary key,
  name text not null,
  sort int not null default 0
);

create table if not exists addons (
  id text primary key,
  name text not null,
  price int not null default 0,
  active boolean not null default true,
  sort int not null default 0
);

create table if not exists menu_items (
  id text primary key,
  name text not null,
  category text not null references categories(id) on update cascade on delete restrict,
  description text not null default '',
  price int not null default 0,
  price_verified boolean not null default true,
  image text not null default '',
  badge text,
  spicy int not null default 0,
  popular boolean not null default false,
  addons boolean not null default true,
  available boolean not null default true,
  sort int not null default 0
);

create table if not exists orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','confirmed','preparing','ready','delivered','cancelled')),
  type text not null check (type in ('delivery','pickup')),
  name text not null check (length(name) between 1 and 120),
  phone text not null check (length(phone) between 5 and 30),
  address text not null default '' check (length(address) <= 500),
  note text not null default '' check (length(note) <= 500),
  items jsonb not null,
  subtotal int not null check (subtotal >= 0),
  fee int not null default 0 check (fee >= 0),
  total int not null check (total >= 0)
);
create index if not exists orders_created_idx on orders (created_at desc);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 1 and 120),
  phone text not null default '' check (length(phone) <= 30),
  message text not null check (length(message) between 1 and 2000),
  is_read boolean not null default false
);

create table if not exists settings (
  key text primary key,
  value text not null default ''
);

-- Row level security -------------------------------------------------------
alter table admins enable row level security;      -- no policies: only is_admin() can read it
alter table categories enable row level security;
alter table addons enable row level security;
alter table menu_items enable row level security;
alter table orders enable row level security;
alter table messages enable row level security;
alter table settings enable row level security;

drop policy if exists "read categories" on categories;
create policy "read categories" on categories for select to anon, authenticated using (true);
drop policy if exists "admin categories" on categories;
create policy "admin categories" on categories for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "read addons" on addons;
create policy "read addons" on addons for select to anon, authenticated using (active or is_admin());
drop policy if exists "admin addons" on addons;
create policy "admin addons" on addons for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "read menu" on menu_items;
create policy "read menu" on menu_items for select to anon, authenticated using (available or is_admin());
drop policy if exists "admin menu" on menu_items;
create policy "admin menu" on menu_items for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "read settings" on settings;
create policy "read settings" on settings for select to anon, authenticated using (true);
drop policy if exists "admin settings" on settings;
create policy "admin settings" on settings for all to authenticated using (is_admin()) with check (is_admin());

-- customers can only create orders / messages, never read them
drop policy if exists "customers create orders" on orders;
create policy "customers create orders" on orders for insert to anon, authenticated with check (status = 'new');
drop policy if exists "admin orders" on orders;
create policy "admin orders" on orders for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "customers create messages" on messages;
create policy "customers create messages" on messages for insert to anon, authenticated with check (is_read = false);
drop policy if exists "admin messages" on messages;
create policy "admin messages" on messages for all to authenticated using (is_admin()) with check (is_admin());

-- Storage bucket for menu photos -------------------------------------------
insert into storage.buckets (id, name, public) values ('menu', 'menu', true) on conflict (id) do nothing;

drop policy if exists "admin upload menu images" on storage.objects;
create policy "admin upload menu images" on storage.objects for insert to authenticated
  with check (bucket_id = 'menu' and public.is_admin());
drop policy if exists "admin update menu images" on storage.objects;
create policy "admin update menu images" on storage.objects for update to authenticated
  using (bucket_id = 'menu' and public.is_admin());
drop policy if exists "admin delete menu images" on storage.objects;
create policy "admin delete menu images" on storage.objects for delete to authenticated
  using (bucket_id = 'menu' and public.is_admin());

-- After creating your admin user in Supabase > Authentication > Users, run:
--   insert into admins (email) values ('your@email.com');
