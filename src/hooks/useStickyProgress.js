import { useEffect, useRef } from 'react'

// For tall sections with a sticky child: reports how far the section has been
// scrolled through (0 → 1) on every animation frame while scrolling.
// `onProgress(p, el)` should write CSS variables / styles directly (no React re-render).
export function useStickyProgress(onProgress) {
  const ref = useRef(null)
  const cb = useRef(onProgress)
  cb.current = onProgress

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0

    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const travel = Math.max(1, r.height - window.innerHeight)
      const p = Math.min(1, Math.max(0, -r.top / travel))
      cb.current(p, el)
    }
    const request = () => {
      if (near && !frame) frame = requestAnimationFrame(update)
    }

    let near = true
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (!frame) frame = requestAnimationFrame(update) }, { rootMargin: '300px 0px' })
    io.observe(el)
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return ref
}

export const clamp01 = (n) => Math.min(1, Math.max(0, n))
// easeInOutCubic
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
