import { Link } from '../router.jsx'
import { info } from '../data/info.js'
import { DAYS, to12h } from '../utils/format.js'
import { Logo } from './Navbar.jsx'
import { FacebookIcon } from './Icons.jsx'

export default function Footer() {
  const sameHours = info.hours.every((h) => h.open === info.hours[0].open && h.close === info.hours[0].close)

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo />
          <p>{info.tagline} Handmade burgers in {info.area}.</p>
          <a href={info.facebook} target="_blank" rel="noreferrer" className="social" aria-label="Facebook">
            <FacebookIcon />
          </a>
        </div>

        <div>
          <h4>Visit</h4>
          <p>{info.address}</p>
          <p className="muted">{info.landmark}</p>
        </div>

        <div>
          <h4>Hours</h4>
          {sameHours ? (
            <p>Every day<br />{to12h(info.hours[0].open)} – {to12h(info.hours[0].close)}</p>
          ) : (
            info.hours.map((h) => (
              <p key={h.day}>{DAYS[h.day].slice(0, 3)} {to12h(h.open)} – {to12h(h.close)}</p>
            ))
          )}
        </div>

        <div>
          <h4>Explore</h4>
          <ul className="footer__links">
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/about">About us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><a href={info.phoneHref}>{info.phone}</a></li>
          </ul>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} Burger Lab. All rights reserved.</span>
        <span>Bashundhara, Dhaka</span>
      </div>
    </footer>
  )
}
