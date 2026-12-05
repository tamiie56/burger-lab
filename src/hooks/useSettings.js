import { useEffect, useState } from 'react'
import { info } from '../data/info.js'
import { db, supabaseEnabled } from '../lib/supabase.js'

const defaults = { deliveryFee: info.deliveryFee, whatsapp: info.whatsapp, acceptingOrders: true }
let cache = null

export function resetSettingsCache() { cache = null }

// Shop settings the admin can change (delivery fee, WhatsApp number, orders on/off).
export function useSettings() {
  const [s, setS] = useState(cache || defaults)

  useEffect(() => {
    if (cache || !supabaseEnabled) return
    let alive = true
    db.select('settings', 'select=key,value')
      .then((rows) => {
        const m = Object.fromEntries((rows || []).map((r) => [r.key, r.value]))
        cache = {
          deliveryFee: m.delivery_fee !== undefined && m.delivery_fee !== '' ? Number(m.delivery_fee) : defaults.deliveryFee,
          whatsapp: m.whatsapp || defaults.whatsapp,
          acceptingOrders: m.accepting_orders !== 'false',
        }
        if (alive) setS(cache)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  return s
}
