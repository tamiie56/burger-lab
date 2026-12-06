import { useEffect, useState } from 'react'
import { info } from '../data/info.js'
import { publicGet } from '../lib/backend.js'

const defaults = { deliveryFee: info.deliveryFee, whatsapp: info.whatsapp, acceptingOrders: true }
let cache = null

export function resetSettingsCache() { cache = null }

// Shop settings the admin can change (delivery fee, WhatsApp number, orders on/off).
export function useSettings() {
  const [s, setS] = useState(cache || defaults)

  useEffect(() => {
    if (cache) return
    let alive = true
    publicGet('settings')
      .then((d) => {
        cache = { ...defaults, ...d }
        if (alive) setS(cache)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  return s
}
