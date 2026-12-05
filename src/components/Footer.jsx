import { useEffect, useRef, useState } from 'react'
import { Link } from '../router.jsx'
import { info } from '../data/info.js'
import { DAYS, to12h } from '../utils/format.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'

export default function Footer() {
  const status = useOpenStatus()
  const markRef = useRef(null)
  const [markIn, setMarkIn] = useState(false)

  // the big wordmark pops in every time it scrolls into view
  useEffect(() => {
    const el = markRef.current
    if (!el) return
    if (!('IntersectionObserver' in window)) return setMarkIn(true)
    const obs = new IntersectionObserver(([e]) => setMarkIn(e.isIntersecting), { threshold: 0.35 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  const sameHours = info.hours.every((h) => h.open === info.hours[0].open && h.close === info.hours[0].close)

  return (
    <footer className="footer">
      <div className="container footer__cta">
        <h2>Hungry yet?</h2>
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

      <div ref={markRef} className={`footer__mark ${markIn ? 'is-in' : ''}`} aria-hidden="true">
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
