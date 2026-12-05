import { useEffect, useRef } from 'react'
import { Link } from '../router.jsx'
import { photos } from '../data/info.js'
import { useStickyProgress } from '../hooks/useStickyProgress.js'
import Img from './Img.jsx'

// Pinned horizontal gallery: scrolling down moves the photo strip sideways.
export default function FoilStrip() {
  const track = useRef(null)
  const dist = useRef(0)

  const ref = useStickyProgress((p, el) => {
    if (track.current) track.current.style.setProperty('--x', `${(-p * dist.current).toFixed(1)}px`)
    el.style.setProperty('--sp', p.toFixed(4))
  })

  // The section is as tall as the strip is wide, so the sideways move matches the scroll
  useEffect(() => {
    const measure = () => {
      const el = ref.current
      const t = track.current
      if (!el || !t) return
      dist.current = Math.max(0, t.scrollWidth - window.innerWidth)
      el.style.height = `${dist.current + window.innerHeight}px`
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [ref])

  return (
    <section className="strip" ref={ref}>
      <div className="strip__pin">
        <div className="strip__track" ref={track}>
          <div className="strip__intro">
            <span className="label">Behind the counter</span>
            <h2>Wrapped in foil. Eaten with both hands.</h2>
            <p>
              Every burger is grilled when you order it and handed over hot. The sauce
              goes everywhere. That's the point.
            </p>
            <Link to="/about" className="btn btn--char">Read our story</Link>
          </div>
          {photos.strip.map((ph, n) => (
            <figure key={ph.src} className={`strip__item strip__item--${ph.shape}`}>
              <div className="strip__frame">
                <Img src={ph.src} alt={ph.caption} />
              </div>
              <figcaption><b>{String(n + 1).padStart(2, '0')}</b>{ph.caption}</figcaption>
            </figure>
          ))}
        </div>
        <div className="strip__bar" aria-hidden="true"><span /></div>
      </div>
    </section>
  )
}
