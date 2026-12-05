import { useEffect } from 'react'

// Magnetic buttons (mouse devices only)
export function useGlobalFx() {
  useEffect(() => {
    let cur = null
    const reset = (el) => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px') }
    const move = (e) => {
      const t = e.target.closest ? e.target.closest('.btn, .icon-btn') : null
      if (cur && cur !== t) reset(cur)
      cur = t
      if (!t) return
      const r = t.getBoundingClientRect()
      t.style.setProperty('--mx', `${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px`)
      t.style.setProperty('--my', `${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`)
    }
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (fine) document.addEventListener('pointermove', move, { passive: true })

    return () => {
      document.removeEventListener('pointermove', move)
    }
  }, [])
}
