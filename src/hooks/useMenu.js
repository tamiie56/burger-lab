import { useEffect, useState } from 'react'

let cache = null

// Loads the menu from /data/menu.json (swap the URL for a real API later).
export function useMenu() {
  const [state, setState] = useState(
    cache ? { data: cache, loading: false, error: null } : { data: null, loading: true, error: null }
  )

  useEffect(() => {
    if (cache) return
    let alive = true
    fetch('/data/menu.json')
      .then((r) => {
        if (!r.ok) throw new Error('Could not load menu')
        return r.json()
      })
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
