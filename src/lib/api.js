import { db, supabaseEnabled } from './supabase.js'

// Customer-side writes. They never block or break the WhatsApp flow: if Supabase is
// missing or fails, the order still goes out on WhatsApp.
export async function saveOrder(order) {
  if (!supabaseEnabled) return
  try {
    await db.insert('orders', {
      id: order.id,
      status: 'new',
      type: order.type,
      name: order.name.trim(),
      phone: order.phone.trim(),
      address: order.type === 'delivery' ? order.address.trim() : '',
      note: order.note.trim(),
      items: order.lines.map((l) => ({
        name: l.name,
        qty: l.qty,
        unit: l.unit,
        addons: (l.addons || []).map((a) => a.name),
      })),
      subtotal: order.subtotal,
      fee: order.fee,
      total: order.total,
    })
  } catch (e) {
    console.warn('Order was not saved to the database', e)
  }
}

export async function saveMessage(m) {
  if (!supabaseEnabled) return
  try {
    await db.insert('messages', { name: m.name.trim(), phone: m.phone.trim(), message: m.message.trim() })
  } catch (e) {
    console.warn('Message was not saved to the database', e)
  }
}
