import { useEffect, useRef, useState } from 'react'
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
  const [dark, setDark] = useState(false) // true = dark text (the section behind the bar is light)
  const headerRef = useRef(null)
  const { count, setOpen: openCart } = useCart()
  const { path } = useRouter()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The bar is transparent, so pick white or dark text from whatever is behind it.
  useEffect(() => {
    let timer = 0
    const probe = () => {
      timer = 0
      const h = headerRef.current
      if (!h) return
      const hit = document.elementsFromPoint(window.innerWidth / 2, Math.min(h.offsetHeight / 2, 36))
      const el = hit.find((n) => !h.contains(n) && !n.closest('.mobile-nav'))
      if (!el) return
      if (el.tagName === 'IMG' || el.tagName === 'VIDEO') return setDark(false) // photos: keep white text
      let n = el
      let lum = 0.99 // page background is light paper
      while (n && n !== document.documentElement) {
        const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g)
        if (m && (m.length < 4 || parseFloat(m[3]) > 0.5)) {
          lum = (0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]) / 255
          break
        }
        n = n.parentElement
      }
      setDark(lum > 0.6)
    }
    // run at most every ~100ms so it never competes with the scroll animations
    const request = () => { if (!timer) timer = window.setTimeout(probe, 100) }
    request()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      window.clearTimeout(timer)
    }
  }, [path])

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
  }, [open])

  return (
    <>
      <header ref={headerRef} className={`header ${scrolled ? 'is-scrolled' : ''} ${dark ? 'is-dark' : ''}`}>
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
