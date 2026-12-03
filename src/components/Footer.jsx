import { info } from '../data/info.js'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <a href="#top" className="logo">
          <span className="logo__flask">⚗</span> BURGER<span className="accent">LAB</span>
        </a>
        <p className="muted">{info.address}</p>
        <div className="footer__links">
          <a href={info.phoneHref}>{info.phone}</a>
          <a href={info.facebook} target="_blank" rel="noreferrer">Facebook</a>
        </div>
        <p className="muted small">© {new Date().getFullYear()} Burger Lab. All rights reserved.</p>
      </div>
    </footer>
  )
}
