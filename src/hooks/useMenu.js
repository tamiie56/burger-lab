import { useEffect, useState } from 'react'
import { db, supabaseEnabled } from '../lib/supabase.js'

let cache = null

export function resetMenuCache() { cache = null }

const fromJson = () =>
  fetch('/data/menu.json').then((r) => {
    if (!r.ok) throw new Error('Could not load menu')
    return r.json()
  })

// Menu comes from Supabase when it is configured; otherwise (or if it fails) from /data/menu.json.
async function loadMenu() {
  if (supabaseEnabled) {
    try {
      const [categories, addons, items] = await Promise.all([
        db.select('categories', 'select=id,name&order=sort.asc,name.asc'),
        db.select('addons', 'select=id,name,price&active=eq.true&order=sort.asc,name.asc'),
        db.select('menu_items', 'select=*&available=eq.true&order=sort.asc,name.asc'),
      ])
      if (items && items.length) {
        return {
          categories,
          addons,
          items: items.map((r) => ({
            id: r.id,
            name: r.name,
            category: r.category,
            description: r.description || '',
            price: Number(r.price),
            priceVerified: r.price_verified,
            image: r.image || '',
            badge: r.badge || null,
            spicy: r.spicy || 0,
            popular: !!r.popular,
            addons: !!r.addons,
          })),
        }
      }
    } catch (e) {
      console.warn('Supabase menu failed, using menu.json', e)
    }
  }
  return fromJson()
}

export function useMenu() {
  const [state, setState] = useState(
    cache ? { data: cache, loading: false, error: null } : { data: null, loading: true, error: null }
  )

  useEffect(() => {
    if (cache) return
    let alive = true
    loadMenu()
      .then((data) => {
        cache = data
        if (alive) setState({ data, loading: false, error: null })
      })
      .catch((error) => alive && setState({ data: null, loading: false, error }))
    return () => {
      alive = false
    }
  }, [])

  return state
}
