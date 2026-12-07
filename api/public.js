// Public endpoints used by the website (no login).
//   GET  /api/public?r=menu        menu for the site
//   GET  /api/public?r=settings    delivery fee, WhatsApp number, orders on/off
//   POST /api/public?r=order       place an order
//   POST /api/public?r=track       find orders by phone number (view only)
//   POST /api/public?r=message     save a contact message
import { q } from './_lib/db.js'
import { handle, send, jsonBody, str, int, HttpError } from './_lib/http.js'

async function getSettings() {
  const rows = await q('select key, value from settings')
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  return {
    deliveryFee: m.delivery_fee !== undefined && m.delivery_fee !== '' ? Number(m.delivery_fee) : 60,
    whatsapp: m.whatsapp || '8801704040370',
    acceptingOrders: m.accepting_orders !== 'false',
  }
}

// Very small per-instance limiter for order look-ups (slows down number guessing)
const hits = new Map()
function tooMany(ip) {
  const now = Date.now()
  if (hits.size > 2000) hits.clear()
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  list.push(now)
  hits.set(ip, list)
  return list.length > 20
}

export default handle(async (req, res) => {
  const r = new URL(req.url, 'http://localhost').searchParams.get('r')

  if (req.method === 'GET' && r === 'menu') {
    const [categories, addons, items] = await Promise.all([
      q('select id, name from categories order by sort, name'),
      q('select id, name, price from addons where active order by sort, name'),
      q('select * from menu_items where available order by sort, name'),
    ])
    return send(
      res,
      200,
      {
        categories,
        addons,
        items: items.map((m) => ({
          id: m.id,
          name: m.name,
          category: m.category,
          description: m.description,
          price: m.price,
          priceVerified: m.price_verified,
          image: m.image,
          badge: m.badge,
          spicy: m.spicy,
          popular: m.popular,
          addons: m.addons,
        })),
      },
      { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300' }
    )
  }

  if (req.method === 'GET' && r === 'settings') {
    return send(res, 200, await getSettings(), { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300' })
  }

  if (req.method === 'POST' && r === 'order') {
    const b = jsonBody(req)
    if (!(await getSettings()).acceptingOrders) throw new HttpError(403, 'Orders are closed right now')
    const type = b.type === 'pickup' ? 'pickup' : 'delivery'
    const name = str(b.name, 120)
    const phone = str(b.phone, 30)
    const digits = phone.replace(/\D/g, '')
    if (!name || digits.length < 10) throw new HttpError(400, 'Name and a valid phone number are required')
    if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 50) throw new HttpError(400, 'Invalid items')
    const items = b.items.map((l) => ({
      name: str(l.name, 120),
      qty: int(l.qty, 1, 99),
      unit: int(l.unit, 0, 100000),
      addons: (Array.isArray(l.addons) ? l.addons : []).slice(0, 10).map((a) => str(a, 80)),
    }))
    const id = /^BL-[A-Z0-9]{3,10}$/.test(b.id) ? b.id : `BL-${Date.now().toString(36).toUpperCase().slice(-6)}`
    await q(
      `insert into orders (id, status, type, name, phone, phone_norm, address, note, items, subtotal, fee, total)
       values ($1,'new',$2,$3,$4,$11,$5,$6,$7::jsonb,$8,$9,$10) on conflict (id) do nothing`,
      [
        id, type, name, phone,
        type === 'delivery' ? str(b.address, 500) : '',
        str(b.note, 500),
        JSON.stringify(items),
        int(b.subtotal, 0, 10000000), int(b.fee, 0, 100000), int(b.total, 0, 10000000),
        digits.slice(-10),
      ]
    )
    return send(res, 201, { ok: true, id })
  }

  // Customer look-up: orders placed with this phone number. View only: no address, note or
  // phone is returned, and only the first name.
  if (req.method === 'POST' && r === 'track') {
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
    if (tooMany(ip)) throw new HttpError(429, 'Too many searches. Please try again in a few minutes.')
    const digits = String(jsonBody(req).phone ?? '').replace(/\D/g, '')
    if (digits.length < 10) throw new HttpError(400, 'Enter a valid mobile number')
    const rows = await q(
      `select id, created_at, status, type, name, items, subtotal, fee, total
       from orders where phone_norm = $1 order by created_at desc limit 10`,
      [digits.slice(-10)]
    )
    return send(res, 200, { orders: rows.map((o) => ({ ...o, name: String(o.name).split(' ')[0] })) }, { 'Cache-Control': 'no-store' })
  }

  if (req.method === 'POST' && r === 'message') {
    const b = jsonBody(req)
    const name = str(b.name, 120)
    const message = str(b.message, 2000)
    if (!name || !message) throw new HttpError(400, 'Name and message are required')
    const phone = str(b.phone, 30)
    // Ignore an identical message sent in the last 60 seconds (double click / retry)
    const [dup] = await q(
      `select 1 as ok from messages where name = $1 and phone = $2 and message = $3 and created_at > now() - interval '60 seconds' limit 1`,
      [name, phone, message]
    )
    if (!dup) await q('insert into messages (name, phone, message) values ($1,$2,$3)', [name, phone, message])
    return send(res, 201, { ok: true })
  }

  throw new HttpError(404, 'Not found')
})
