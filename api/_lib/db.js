import { neon } from '@neondatabase/serverless'
import { seed } from './seed.js'

let sql = null
let ready = null

function client() {
  if (!sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
    if (!url) throw new Error('DATABASE_URL is not set. Connect a Neon database to this Vercel project.')
    sql = neon(url)
  }
  return sql
}

const SCHEMA = [
  `create table if not exists categories (
    id text primary key, name text not null, sort int not null default 0)`,
  `create table if not exists addons (
    id text primary key, name text not null, price int not null default 0,
    active boolean not null default true, sort int not null default 0)`,
  `create table if not exists menu_items (
    id text primary key, name text not null,
    category text not null references categories(id) on update cascade on delete restrict,
    description text not null default '', price int not null default 0,
    price_verified boolean not null default true, image text not null default '',
    badge text, spicy int not null default 0, popular boolean not null default false,
    addons boolean not null default true, available boolean not null default true,
    sort int not null default 0)`,
  `create table if not exists orders (
    id text primary key, created_at timestamptz not null default now(),
    status text not null default 'new', type text not null,
    name text not null, phone text not null, address text not null default '',
    note text not null default '', items jsonb not null,
    subtotal int not null, fee int not null default 0, total int not null)`,
  `create index if not exists orders_created_idx on orders (created_at desc)`,
  // last 10 digits of the phone number, used so customers can find their orders by number
  `alter table orders add column if not exists phone_norm text`,
  `create index if not exists orders_phone_idx on orders (phone_norm)`,
  `update orders set phone_norm = right(regexp_replace(phone, '\\D', '', 'g'), 10) where phone_norm is null`,
  `create table if not exists messages (
    id bigserial primary key, created_at timestamptz not null default now(),
    name text not null, phone text not null default '', message text not null,
    is_read boolean not null default false)`,
  `create table if not exists settings (key text primary key, value text not null default '')`,
]

// Creates the tables on first use and loads the starter menu when the database is empty.
async function setup() {
  const s = client()
  for (const stmt of SCHEMA) await s.query(stmt)
  const [{ n }] = await s.query('select count(*)::int as n from categories')
  if (n === 0) {
    for (const [i, c] of seed.categories.entries()) {
      await s.query('insert into categories (id, name, sort) values ($1,$2,$3) on conflict do nothing', [c.id, c.name, i])
    }
    for (const [i, a] of seed.addons.entries()) {
      await s.query('insert into addons (id, name, price, sort) values ($1,$2,$3,$4) on conflict do nothing', [a.id, a.name, a.price, i])
    }
    for (const [i, m] of seed.items.entries()) {
      await s.query(
        `insert into menu_items (id,name,category,description,price,price_verified,image,badge,spicy,popular,addons,sort)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) on conflict do nothing`,
        [m.id, m.name, m.category, m.description || '', m.price, m.priceVerified !== false, m.image || '', m.badge || null, m.spicy || 0, !!m.popular, !!m.addons, i]
      )
    }
    for (const [k, v] of [['delivery_fee', '60'], ['whatsapp', '8801704040370'], ['accepting_orders', 'true']]) {
      await s.query('insert into settings (key, value) values ($1,$2) on conflict do nothing', [k, v])
    }
  }
}

export async function q(text, params = []) {
  if (!ready) ready = setup().catch((e) => { ready = null; throw e })
  await ready
  return client().query(text, params)
}
