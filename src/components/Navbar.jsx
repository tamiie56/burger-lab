import { useEffect, useState } from 'react'
import { info } from '../data/info.js'

const links = [
  { href: '#signature', label: 'Signature' },
  { href: '#menu', label: 'Menu' },
  { href: '#about', label: 'The Lab' },
  { href: '#location', label: 'Find Us' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="container nav__inner">
        <a href="#top" className="logo" onClick={() => setOpen(false)}>
          <span className="logo__flask">⚗</span> BURGER<span className="accent">LAB</span>
        </a>

        <nav className={`nav__links ${open ? 'is-open' : ''}`}>
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href={info.phoneHref} className="btn btn--primary btn--sm">
            Call to Order
          </a>
        </nav>

        <button
          className={`burger-toggle ${open ? 'is-open' : ''}`}
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
