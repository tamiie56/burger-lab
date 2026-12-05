import { useEffect, useRef } from 'react'

// A paragraph whose words darken one by one as it scrolls through the screen.
export default function ScrubText({ text, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const words = [...el.querySelectorAll('.scrub__w')]
    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 when the block's top is at 85% of the screen, 1 when its bottom reaches 45%
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)))
      const lit = p * words.length
      words.forEach((w, i) => w.classList.toggle('is-lit', i < lit))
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
  }, [text])

  return (
    <p className={`scrub ${className}`} ref={ref} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="scrub__w" aria-hidden="true">{w} </span>
      ))}
    </p>
  )
}
