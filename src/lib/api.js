import { publicPost } from './backend.js'

// Customer-side writes. They never block or break the WhatsApp flow: if the API is
// missing or fails, the order still goes out on WhatsApp.
export async function saveOrder(order) {
  try {
    await publicPost('order', {
      id: order.id,
      type: order.type,
      name: order.name,
      phone: order.phone,
      address: order.address,
      note: order.note,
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
  try {
    await publicPost('message', { name: m.name, phone: m.phone, message: m.message })
  } catch (e) {
    console.warn('Message was not saved to the database', e)
  }
}
