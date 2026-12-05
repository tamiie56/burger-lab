import { useEffect, useState } from 'react'
import { Link, useRouter } from '../router.jsx'
import { useCart } from '../context/CartContext.jsx'
import { info } from '../data/info.js'
import { BagIcon, CloseIcon, MenuIcon } from './Icons.jsx'

const links = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Logo() {
  return (
    <span className="logo">
      <img className="logo-img" src="/images/logo.png" alt="" width="56" height="56" />
      <span className="logo__text">
        <span className="logo__burger">Burger</span>
        <span className="logo__lab">Lab</span>
      </span>
    </span>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { count, setOpen: openCart } = useCart()
  const { path } = useRouter()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
  }, [open])

  return (
    <>
      <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container header__inner">
          <Link to="/" aria-label="Burger Lab home" className="header__logo"><Logo /></Link>

          <nav className="nav" aria-label="Main">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="nav__link" activeClassName="is-active">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="header__actions">
            <Link to="/menu" className="btn btn--sm btn--char hide-md">Order now</Link>
            <button
              className="icon-btn cart-btn"
              onClick={() => openCart(true)}
              aria-label={`Open cart, ${count} items`}
            >
              <BagIcon />
              {count > 0 && <span key={count} className="cart-btn__count">{count}</span>}
            </button>
            <button className="icon-btn show-md" onClick={() => setOpen(true)} aria-label="Open menu">
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-nav ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="container mobile-nav__head">
          <Logo />
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu"><CloseIcon /></button>
        </div>
        <nav className="container mobile-nav__links">
          {links.map((l, i) => (
            <Link
              key={l.to}
              to={l.to}
              className="mobile-nav__link"
              activeClassName="is-active"
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : '0ms' }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="container mobile-nav__foot">
          <Link to="/menu" className="btn btn--mustard btn--block btn--lg">Order now</Link>
          <a href={info.phoneHref} className="btn btn--line-light btn--block">Call {info.phone}</a>
        </div>
      </div>
    </>
  )
}
