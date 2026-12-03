import { useEffect, useState } from 'react'
import { Link, useRouter } from '../router.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useOpenStatus } from '../hooks/useOpenStatus.js'
import { info } from '../data/info.js'
import { BagIcon, CloseIcon, MenuIcon, PhoneIcon } from './Icons.jsx'

const links = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Logo() {
  return (
    <span className="logo">
      <span className="logo__mark">BL</span>
      <span className="logo__text">Burger Lab</span>
    </span>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { count, setOpen: openCart } = useCart()
  const status = useOpenStatus()
  const { path } = useRouter()

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <>
      <div className="topbar">
        <div className="container topbar__inner">
          <span className={`status ${status.open ? 'is-open' : ''}`}>
            <i /> {status.label}
          </span>
          <a href={info.phoneHref} className="topbar__phone">
            <PhoneIcon width={14} height={14} /> {info.phone}
          </a>
        </div>
      </div>

      <header className="header">
        <div className="container header__inner">
          <Link to="/" aria-label="Burger Lab home"><Logo /></Link>

          <nav className="nav" aria-label="Main">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="nav__link" activeClassName="is-active">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="header__actions">
            <Link to="/menu" className="btn btn--primary btn--sm hide-sm">Order Now</Link>
            <button className="icon-btn cart-btn" onClick={() => openCart(true)} aria-label={`Open cart, ${count} items`}>
              <BagIcon />
              {count > 0 && <span className="cart-btn__count">{count}</span>}
            </button>
            <button className="icon-btn show-sm" onClick={() => setOpen(true)} aria-label="Open menu">
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-nav ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="mobile-nav__head">
          <Logo />
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu"><CloseIcon /></button>
        </div>
        <nav>
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="mobile-nav__link" activeClassName="is-active">{l.label}</Link>
          ))}
        </nav>
        <div className="mobile-nav__foot">
          <Link to="/menu" className="btn btn--primary btn--block">Order Now</Link>
          <a href={info.phoneHref} className="btn btn--outline btn--block">Call {info.phone}</a>
        </div>
      </div>
    </>
  )
}
