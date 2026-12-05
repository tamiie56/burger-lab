import { useEffect, useRef } from 'react'

// Writes a --p CSS variable (0 → 1) on the element as it scrolls through the viewport.
// 0 = element's top hits the bottom of the screen, 1 = element's bottom leaves the top.
// Used for parallax and scroll-linked text reveals without re-rendering React.
export function useScrollProgress() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0

    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
      el.style.setProperty('--p', p.toFixed(4))
    }
    const onScroll = () => {
      if (near && !frame) frame = requestAnimationFrame(update)
    }

    let near = true
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (!frame) frame = requestAnimationFrame(update) }, { rootMargin: '300px 0px' })
    io.observe(el)
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return ref
}
