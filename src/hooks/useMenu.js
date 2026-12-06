import { useEffect, useState } from 'react'
import { publicGet } from '../lib/backend.js'

let cache = null

export function resetMenuCache() { cache = null }

const fromJson = () =>
  fetch('/data/menu.json').then((r) => {
    if (!r.ok) throw new Error('Could not load menu')
    return r.json()
  })

// Menu comes from the database (/api/public) and falls back to /data/menu.json if that is unavailable.
async function loadMenu() {
  try {
    const data = await publicGet('menu')
    if (data.items && data.items.length) return data
  } catch (e) {
    console.warn('API menu failed, using menu.json', e)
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
