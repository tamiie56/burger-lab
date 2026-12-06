import { publicPost } from './backend.js'

export const toItems = (lines) =>
  lines.map((l) => ({
    name: l.name,
    qty: l.qty,
    unit: l.unit,
    addons: (l.addons || []).map((a) => a.name),
  }))

// Places the order. Throws if it could not be saved, so the customer is never told
// "thank you" for an order the shop did not receive.
export async function placeOrder(order) {
  await publicPost('order', {
    id: order.id,
    type: order.type,
    name: order.name,
    phone: order.phone,
    address: order.address,
    note: order.note,
    items: toItems(order.lines),
    subtotal: order.subtotal,
    fee: order.fee,
    total: order.total,
  })
}

// Orders placed with a phone number (view only)
export const trackOrders = (phone) => publicPost('track', { phone })

// Contact messages never block the WhatsApp hand-off
export async function saveMessage(m) {
  try {
    await publicPost('message', { name: m.name, phone: m.phone, message: m.message })
  } catch (e) {
    console.warn('Message was not saved to the database', e)
  }
}
