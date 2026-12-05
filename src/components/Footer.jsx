import { useEffect, useRef, useState } from 'react'
import { Link } from '../router.jsx'
import { info } from '../data/info.js'
import { DAYS, to12h } from '../utils/format.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'

const EMBERS = [
  [6, 5, 4.2, 0], [13, 7, 5.6, 1.4], [21, 4, 3.8, 2.6], [29, 6, 5.1, 0.7], [37, 8, 6.2, 3.1],
  [45, 5, 4.4, 1.9], [53, 6, 5.4, 0.3], [61, 4, 3.9, 2.2], [69, 7, 5.9, 3.6], [77, 5, 4.6, 1.1],
  [85, 6, 5.2, 2.8], [93, 4, 4.0, 0.9],
]

// [x%, size px, duration s, delay s, drift px]
const SMOKE = [
  [14, 90, 7, 0, -30], [28, 120, 8.5, 2.4, 40], [42, 100, 7.5, 4.1, -20], [55, 130, 9, 1.2, 30],
  [68, 95, 7.8, 5.3, -40], [80, 115, 8.2, 3.2, 25], [90, 85, 7.2, 6.1, -15],
]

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
        <h2>Hungry <em>yet?</em></h2>
        <div className="footer__cta-side">
          <p>Order online and we'll confirm on WhatsApp. Or just call the shop.</p>
          <div className="btn-row">
            <Link to="/menu" className="btn btn--mustard btn--lg">Start your order</Link>
            <a href={info.phoneHref} className="btn btn--line-light btn--lg">{info.phone}</a>
          </div>
        </div>
      </div>

      <div className="container footer__grid">
        <div>
          <h4>Find us</h4>
          <p>{info.address}</p>
          <p className="footer__muted">{info.landmark}</p>
        </div>
        <div>
          <h4>Hours</h4>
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
          <h4>Pages</h4>
          <ul className="footer__links">
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><a href={info.facebook} target="_blank" rel="noreferrer">Facebook</a></li>
          </ul>
        </div>
      </div>

      <div className="footer__fire" aria-hidden="true">
        <svg className="fire-defs" width="0" height="0" focusable="false">
          <filter id="flame" x="-5%" y="-30%" width="110%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="2" seed="3" result="n">
              <animate attributeName="baseFrequency" dur="7s" values="0.012 0.05;0.018 0.085;0.012 0.05" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <div className="fire-glow" />
        <div className="smoke">
          {SMOKE.map(([x, s, d, delay, dx], i) => (
            <span key={i} style={{ '--x': `${x}%`, '--s': `${s}px`, '--d': `${d}s`, '--delay': `-${delay}s`, '--dx': `${dx}px` }} />
          ))}
        </div>
        <div className="embers">
          {EMBERS.map(([x, s, d, delay], i) => (
            <span key={i} style={{ '--x': `${x}%`, '--s': `${s}px`, '--d': `${d}s`, '--delay': `-${delay}s` }} />
          ))}
        </div>
        <div ref={markRef} className="footer__mark">
          {[...'Burger Lab'].map((ch, i) => (
            <span key={i} data-c={ch === ' ' ? '\u00a0' : ch} style={{ '--i': i }}>{ch === ' ' ? '\u00a0' : ch}</span>
          ))}
        </div>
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
