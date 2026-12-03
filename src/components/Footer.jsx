import { Link } from '../router.jsx'
import { info, photos } from '../data/info.js'
import { DAYS, to12h } from '../utils/format.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'
import { FacebookIcon } from './Icons.jsx'

export default function Footer() {
  const status = useOpenStatus()
  const sameHours = info.hours.every((h) => h.open === info.hours[0].open && h.close === info.hours[0].close)

  return (
    <footer className="footer">
      <div className="footer__cta">
        <div className="footer__cta-bg" aria-hidden="true"><img src={photos.footer} alt="" loading="lazy" /></div>
        <div className="container footer__cta-inner">
          <h2>Hungry <em>yet?</em></h2>
          <Link to="/menu" className="btn btn--accent btn--lg">Start your order</Link>
        </div>
      </div>

      <div className="container footer__grid">
        <div>
          <h4>Visit</h4>
          <p>{info.address}</p>
          <p className="footer__muted">{info.landmark}</p>
        </div>
        <div>
          <h4>Hours</h4>
          {sameHours ? (
            <p>Every day, {to12h(info.hours[0].open)} – {to12h(info.hours[0].close)}</p>
          ) : (
            info.hours.map((h) => (
              <p key={h.day}>{DAYS[h.day].slice(0, 3)} {to12h(h.open)} – {to12h(h.close)}</p>
            ))
          )}
          <p className={`status ${status.open ? 'is-open' : ''}`}><i />{status.label}</p>
        </div>
        <div>
          <h4>Contact</h4>
          <p><a href={info.phoneHref}>{info.phone}</a></p>
          <a href={info.facebook} target="_blank" rel="noreferrer" className="footer__social">
            <FacebookIcon width={18} height={18} /> Facebook
          </a>
        </div>
        <div>
          <h4>Explore</h4>
          <ul className="footer__links">
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer__wordmark" aria-hidden="true">Burger Lab</div>

      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} Burger Lab, Bashundhara</span>
        <span>Messy by design.</span>
      </div>
    </footer>
  )
}
