import { useEffect, useRef, useState } from 'react'
import { Link } from '../router.jsx'
import { info } from '../data/info.js'
import { DAYS, to12h } from '../utils/format.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'

export default function Footer() {
  const status = useOpenStatus()
  const markRef = useRef(null)

  // Big wordmark: the letters rise one after another, driven by the scroll position
  // (so it is smooth in both directions), and lean up toward the cursor like a wave.
  useEffect(() => {
    const el = markRef.current
    if (!el) return
    const letters = [...el.children]
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--p', '1')
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (r.height * 0.95)))
      el.style.setProperty('--p', p.toFixed(4))
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)

    let move = 0
    let px = 0
    const wave = () => {
      move = 0
      const size = parseFloat(getComputedStyle(el).fontSize)
      letters.forEach((l) => {
        const b = l.getBoundingClientRect()
        const d = (px - (b.left + b.width / 2)) / (size * 0.9)
        l.style.setProperty('--lift', Math.exp(-d * d * 1.5).toFixed(3))
      })
    }
    const onMove = (e) => { px = e.clientX; if (!move) move = requestAnimationFrame(wave) }
    const onLeave = () => {
      cancelAnimationFrame(move)
      move = 0
      letters.forEach((l) => l.style.setProperty('--lift', '0'))
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)

    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(move)
    }
  }, [])
  const sameHours = info.hours.every((h) => h.open === info.hours[0].open && h.close === info.hours[0].close)

  return (
    <footer className="footer">
      <div className="container footer__cta">
        <h2>Hungry for science?</h2>
        <div className="footer__cta-side">
          <p>Order online and we'll confirm on WhatsApp. Or just call the lab.</p>
          <div className="btn-row">
            <Link to="/menu" className="btn btn--mustard btn--lg">Start your order</Link>
            <a href={info.phoneHref} className="btn btn--line-light btn--lg">{info.phone}</a>
          </div>
        </div>
      </div>

      <div className="container footer__grid">
        <div>
          <h4>Coordinates</h4>
          <p>{info.address}</p>
          <p className="footer__muted">{info.landmark}</p>
        </div>
        <div>
          <h4>Lab hours</h4>
          {sameHours ? (
            <p>Every day, {to12h(info.hours[0].open)} to {to12h(info.hours[0].close)}</p>
          ) : (
            info.hours.map((h) => (
              <p key={h.day}>{DAYS[h.day].slice(0, 3)} {to12h(h.open)} to {to12h(h.close)}</p>
            ))
          )}
          <p className={`status ${status.open ? 'is-open' : ''}`}><i />{status.label}</p>
        </div>
        <div>
          <h4>Index</h4>
          <ul className="footer__links">
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><a href={info.facebook} target="_blank" rel="noreferrer">Facebook</a></li>
          </ul>
        </div>
      </div>

      <div ref={markRef} className="footer__mark" aria-hidden="true">
        {[...'Burger Lab'].map((ch, i) => (
          <span key={i} style={{ '--i': i }}>{ch === ' ' ? ' ' : ch}</span>
        ))}
      </div>

      <div className="container footer__bottom">
        <span className="footer__legal">
          <a href="https://regantify.com/legal/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>
          <span aria-hidden="true">/</span>
          <a href="https://regantify.com/legal/terms" target="_blank" rel="noreferrer">Terms &amp; Condition</a>
        </span>
        <span className="footer__copy">© {new Date().getFullYear()} Reserved by Burger Lab.</span>
        <span className="footer__credit">
          System Design &amp; Developed By : <a href="https://regantoitsolution.com/" target="_blank" rel="noreferrer">Reganto IT Solution</a>
        </span>
      </div>
    </footer>
  )
}
