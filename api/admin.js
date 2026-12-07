// Admin API. One endpoint: POST /api/admin  { action, ...data }.
// "login" is open; every other action needs the Bearer token returned by login.
import { q } from './_lib/db.js'
import { checkLogin, requireAdmin } from './_lib/auth.js'
import { handle, send, jsonBody, str, int, HttpError } from './_lib/http.js'

const STATUSES = ['new', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
const needId = (b) => {
  const id = str(b.id, 80)
  if (!id) throw new HttpError(400, 'Missing id')
  return id
}

const actions = {
  me: async (b, p) => ({ ok: true, email: p.email }),

  stats: async () => {
    const day = "date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'"
    const [o] = await q(`select
      count(*) filter (where status = 'new')::int as new_orders,
      count(*) filter (where status <> 'cancelled' and created_at >= ${day})::int as orders_today,
      coalesce(sum(total) filter (where status <> 'cancelled' and created_at >= ${day}), 0)::int as sales_today,
      coalesce(sum(total) filter (where status <> 'cancelled' and created_at >= now() - interval '7 days'), 0)::int as sales_week
      from orders`)
    const [m] = await q('select count(*)::int as n from messages where not is_read')
    const [i] = await q('select count(*)::int as n from menu_items')
    return { ...o, unread: m.n, items: i.n }
  },

  // Everything the dashboard needs in one call
  dashboard: async () => {
    const today = "date_trunc('day', now() at time zone 'Asia/Dhaka')"
    const [daily, top, recent, [o], [m], [i]] = await Promise.all([
      q(`select to_char(d, 'YYYY-MM-DD') as day, count(o.id)::int as orders, coalesce(sum(o.total), 0)::int as sales
         from generate_series(${today} - interval '6 days', ${today}, interval '1 day') d
         left join orders o on o.status <> 'cancelled' and date_trunc('day', o.created_at at time zone 'Asia/Dhaka') = d
         group by d order by d`),
      q(`select l->>'name' as name, sum((l->>'qty')::int)::int as qty
         from orders, jsonb_array_elements(items) l
         where status <> 'cancelled' and created_at >= now() - interval '30 days'
         group by 1 order by 2 desc limit 5`),
      q('select id, created_at, status, type, name, total from orders order by created_at desc limit 6'),
      q(`select count(*) filter (where status = 'new')::int as new_orders from orders`),
      q('select count(*)::int as n from messages where not is_read'),
      q('select count(*)::int as n from menu_items'),
    ])
    return { daily, top, recent, new_orders: o.new_orders, unread: m.n, items: i.n }
  },

  'orders.list': () => q('select * from orders order by created_at desc limit 200'),
  'orders.status': async (b) => {
    if (!STATUSES.includes(b.status)) throw new HttpError(400, 'Invalid status')
    await q('update orders set status = $2 where id = $1', [needId(b), b.status])
    return { ok: true }
  },
  'orders.delete': async (b) => {
    await q('delete from orders where id = $1', [needId(b)])
    return { ok: true }
  },

  'messages.list': () => q('select * from messages order by created_at desc limit 200'),
  'messages.read': async (b) => {
    await q('update messages set is_read = $2 where id = $1', [int(b.id, 1, 2 ** 53), !!b.is_read])
    return { ok: true }
  },
  'messages.delete': async (b) => {
    await q('delete from messages where id = $1', [int(b.id, 1, 2 ** 53)])
    return { ok: true }
  },

  'menu.all': async () => {
    const [items, categories, addons] = await Promise.all([
      q('select * from menu_items order by sort, name'),
      q('select * from categories order by sort, name'),
      q('select * from addons order by sort, name'),
    ])
    return { items, categories, addons }
  },
  'item.save': async (b) => {
    const m = b.item || {}
    const name = str(m.name, 120)
    const id = slug(m.id || name)
    if (!id || !name) throw new HttpError(400, 'Name is required')
    const [cat] = await q('select 1 as ok from categories where id = $1', [str(m.category, 80)])
    if (!cat) throw new HttpError(400, 'Please choose a valid category')
    await q(
      `insert into menu_items (id,name,category,description,price,price_verified,image,badge,spicy,popular,addons,available,sort)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       on conflict (id) do update set name=excluded.name, category=excluded.category, description=excluded.description,
         price=excluded.price, price_verified=excluded.price_verified, image=excluded.image, badge=excluded.badge,
         spicy=excluded.spicy, popular=excluded.popular, addons=excluded.addons, available=excluded.available, sort=excluded.sort`,
      [
        id, name, str(m.category, 80), str(m.description, 1000), int(m.price, 0, 100000), m.price_verified !== false,
        str(m.image, 1000), str(m.badge, 60) || null, int(m.spicy || 0, 0, 3), !!m.popular, !!m.addons, m.available !== false,
        int(m.sort || 0, -1000, 100000),
      ]
    )
    return { ok: true, id }
  },
  'item.available': async (b) => {
    await q('update menu_items set available = $2 where id = $1', [needId(b), !!b.available])
    return { ok: true }
  },
  'item.delete': async (b) => {
    await q('delete from menu_items where id = $1', [needId(b)])
    return { ok: true }
  },

  'category.save': async (b) => {
    const r = b.row || {}
    const name = str(r.name, 80)
    const id = slug(r.id || name)
    if (!id || !name) throw new HttpError(400, 'Name is required')
    await q(
      'insert into categories (id, name, sort) values ($1,$2,$3) on conflict (id) do update set name = excluded.name, sort = excluded.sort',
      [id, name, int(r.sort || 0, -1000, 100000)]
    )
    return { ok: true }
  },
  'category.delete': async (b) => {
    try {
      await q('delete from categories where id = $1', [needId(b)])
    } catch {
      throw new HttpError(400, 'This category still has menu items. Move or delete them first.')
    }
    return { ok: true }
  },

  'addon.save': async (b) => {
    const r = b.row || {}
    const name = str(r.name, 80)
    const id = slug(r.id || name)
    if (!id || !name) throw new HttpError(400, 'Name is required')
    await q(
      `insert into addons (id, name, price, active, sort) values ($1,$2,$3,$4,$5)
       on conflict (id) do update set name = excluded.name, price = excluded.price, active = excluded.active, sort = excluded.sort`,
      [id, name, int(r.price || 0, 0, 100000), r.active !== false, int(r.sort || 0, -1000, 100000)]
    )
    return { ok: true }
  },
  'addon.delete': async (b) => {
    await q('delete from addons where id = $1', [needId(b)])
    return { ok: true }
  },

  'settings.get': async () => {
    const rows = await q('select key, value from settings')
    return Object.fromEntries(rows.map((r) => [r.key, r.value]))
  },
  'settings.save': async (b) => {
    const v = b.values || {}
    const rows = [
      ['delivery_fee', String(int(v.delivery_fee || 0, 0, 100000))],
      ['whatsapp', str(v.whatsapp, 20).replace(/\D/g, '')],
      ['accepting_orders', v.accepting_orders === false || v.accepting_orders === 'false' ? 'false' : 'true'],
    ]
    for (const [k, val] of rows) {
      await q('insert into settings (key, value) values ($1,$2) on conflict (key) do update set value = excluded.value', [k, val])
    }
    return { ok: true }
  },
}

export default handle(async (req, res) => {
  if (req.method !== 'POST') throw new HttpError(405, 'Use POST')
  const b = jsonBody(req)
  if (b.action === 'login') {
    const token = await checkLogin(str(b.email, 200), String(b.password ?? ''))
    return send(res, 200, { token, email: str(b.email, 200).toLowerCase() })
  }
  const payload = requireAdmin(req)
  const fn = actions[b.action]
  if (!fn) throw new HttpError(400, 'Unknown action')
  send(res, 200, await fn(b, payload), { 'Cache-Control': 'no-store' })
})
