import { useEffect } from 'react'

// Page scroll progress bar + magnetic buttons (mouse devices only)
export function useGlobalFx() {
  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    const update = () => {
      frame = 0
      const max = root.scrollHeight - window.innerHeight
      root.style.setProperty('--page', max > 0 ? (window.scrollY / max).toFixed(4) : '0')
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    const ro = new ResizeObserver(request)
    ro.observe(document.body)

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
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      document.removeEventListener('pointermove', move)
      ro.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
}
