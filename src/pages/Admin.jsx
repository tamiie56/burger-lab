import { useCallback, useEffect, useRef, useState } from 'react'
import { signIn, signOut, getSessionEmail, admin } from '../lib/backend.js'
import '../admin/admin.css'
import { Icon } from '../admin/icons.jsx'
import { UiProvider, initials } from '../admin/ui.jsx'
import Dashboard from '../admin/Dashboard.jsx'
import Orders from '../admin/Orders.jsx'
import MenuManager from '../admin/MenuManager.jsx'
import Messages from '../admin/Messages.jsx'
import Settings from '../admin/Settings.jsx'

const NAV = [
  ['dashboard', 'Dashboard', 'dashboard'],
  ['orders', 'Orders', 'orders'],
  ['menu', 'Menu', 'menu'],
  ['messages', 'Messages', 'messages'],
  ['settings', 'Settings', 'settings'],
]

const store = {
  get: (k, d) => {
    try { return localStorage.getItem(k) ?? d } catch { return d }
  },
  set: (k, v) => {
    try { localStorage.setItem(k, v) } catch { /* ignore */ }
  },
}

// Short beep when a new order arrives (browsers allow it after you have clicked in the page)
function beep() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    const c = new AC()
    const o = c.createOscillator()
    const g = c.createGain()
    o.connect(g)
    g.connect(c.destination)
    o.frequency.value = 880
    g.gain.setValueAtTime(0.2, c.currentTime)
    o.start()
    o.stop(c.currentTime + 0.5)
    setTimeout(() => c.close(), 800)
  } catch { /* ignore */ }
}

function useTheme() {
  const [theme, setTheme] = useState(store.get('bl-admin-theme', 'dark'))
  const toggle = () => {
    const n = theme === 'dark' ? 'light' : 'dark'
    setTheme(n)
    store.set('bl-admin-theme', n)
  }
  return [theme, toggle]
}

function Login({ onDone, theme }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const s = await signIn(email.trim(), password)
      onDone(s.email)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="a-root" data-theme={theme}>
      <div className="a-login">
        <section className="a-login__brand">
          <div className="a-login__logo">
            <img src="/images/logo.png" alt="" />
            <span>Burger Lab</span>
          </div>
          <div>
            <h2>Run the kitchen from one screen.</h2>
            <p>Live orders, menu, messages and shop settings, all in one place.</p>
            <ul>
              <li><Icon name="orders" size={16} /> Orders arrive instantly, with a sound alert</li>
              <li><Icon name="menu" size={16} /> Edit prices, photos and availability in seconds</li>
              <li><Icon name="trend" size={16} /> See today's sales and best sellers</li>
            </ul>
          </div>
          <small>Staff access only</small>
        </section>

        <section className="a-login__form">
          <form onSubmit={submit}>
            <h1>Welcome back</h1>
            <p className="a-muted">Sign in to the Burger Lab admin.</p>
            <label className="a-field">
              <span>Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" placeholder="you@example.com" />
            </label>
            <label className="a-field">
              <span>Password</span>
              <div className="a-input-wrap">
                <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" placeholder="Your password" />
                <button type="button" className="a-link-btn" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
              </div>
            </label>
            {error && <div className="a-alert">{error}</div>}
            <button className="a-btn a-btn--primary a-btn--lg" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default function Admin() {
  const [email, setEmail] = useState(getSessionEmail())
  const [ok, setOk] = useState(null) // null = checking, true = signed in, Error = API problem
  const [tab, setTab] = useState(store.get('bl-admin-tab', 'dashboard'))
  const [counts, setCounts] = useState({ new_orders: 0, unread: 0 })
  const [sound, setSound] = useState(store.get('bl-admin-sound', 'on') === 'on')
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, toggleTheme] = useTheme()
  const prevNew = useRef(null)
  const soundRef = useRef(sound)
  soundRef.current = sound

  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'
    m.content = 'noindex'
    document.head.appendChild(m)
    return () => m.remove()
  }, [])

  useEffect(() => {
    if (!email) { setOk(null); return }
    let alive = true
    admin('me')
      .then(() => alive && setOk(true))
      .catch((e) => {
        if (!alive) return
        if (e.status === 401) { signOut(); setEmail(null) } else setOk(e)
      })
    return () => { alive = false }
  }, [email])

  useEffect(() => {
    const out = () => { setEmail(null); setOk(null) }
    window.addEventListener('bl-auth-expired', out)
    return () => window.removeEventListener('bl-auth-expired', out)
  }, [])

  // Poll counts on every page: beep + badge + page title when a new order arrives
  const refresh = useCallback(() =>
    admin('stats')
      .then((st) => {
        if (prevNew.current !== null && st.new_orders > prevNew.current && soundRef.current) beep()
        prevNew.current = st.new_orders
        setCounts({ new_orders: st.new_orders, unread: st.unread })
      })
      .catch(() => {}), [])

  useEffect(() => {
    if (ok !== true) return
    refresh()
    const t = setInterval(refresh, 20000)
    return () => clearInterval(t)
  }, [ok, refresh])

  useEffect(() => {
    document.title = counts.new_orders ? `(${counts.new_orders}) New order | Burger Lab admin` : 'Admin | Burger Lab'
  }, [counts.new_orders])

  const go = (id) => {
    setTab(id)
    store.set('bl-admin-tab', id)
    setMenuOpen(false)
    window.scrollTo({ top: 0 })
  }
  const logout = () => { signOut(); setEmail(null); setOk(null) }
  const toggleSound = () => {
    const n = !sound
    setSound(n)
    store.set('bl-admin-sound', n ? 'on' : 'off')
    if (n) beep()
  }

  if (!email) return <Login onDone={setEmail} theme={theme} />
  if (ok === null) return <div className="a-root a-center" data-theme={theme}><div className="a-spinner" /></div>
  if (ok instanceof Error) {
    return (
      <div className="a-root a-center" data-theme={theme}>
        <div className="a-card a-notice">
          <h2>Admin is not available</h2>
          <p>{ok.message}. If you are running <code>npm run dev</code>, the /api routes only work on Vercel or with <code>vercel dev</code>.</p>
          <button className="a-btn" onClick={logout}>Sign out</button>
        </div>
      </div>
    )
  }

  const badge = { orders: counts.new_orders, messages: counts.unread }
  const current = NAV.find((n) => n[0] === tab) || NAV[0]

  return (
    <UiProvider>
      <div className="a-root" data-theme={theme}>
        <div className={`a-scrim ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen(false)} />
        <aside className={`a-side ${menuOpen ? 'is-open' : ''}`}>
          <div className="a-brand">
            <img src="/images/logo.png" alt="" />
            <div>
              <strong>Burger Lab</strong>
              <span>Admin</span>
            </div>
          </div>
          <nav className="a-nav">
            {NAV.map(([id, label, icon]) => (
              <button key={id} className={tab === id ? 'is-active' : ''} onClick={() => go(id)}>
                <Icon name={icon} />
                <span>{label}</span>
                {badge[id] > 0 && <em>{badge[id]}</em>}
              </button>
            ))}
          </nav>
          <div className="a-side__foot">
            <a href="/" target="_blank" rel="noreferrer" className="a-side__link"><Icon name="external" size={16} /> View website</a>
            <div className="a-user">
              <div className="a-avatar">{initials(email.split('@')[0])}</div>
              <div className="a-user__meta">
                <strong>{email.split('@')[0]}</strong>
                <span>{email}</span>
              </div>
              <button className="a-icon-btn" onClick={logout} title="Sign out" aria-label="Sign out"><Icon name="logout" size={17} /></button>
            </div>
          </div>
        </aside>

        <div className="a-main">
          <header className="a-top">
            <button className="a-icon-btn a-top__burger" onClick={() => setMenuOpen(true)} aria-label="Menu"><Icon name="burger" /></button>
            <div className="a-top__title">{current[1]}</div>
            <div className="a-top__right">
              <span className="a-live"><i /> Live</span>
              <button className="a-icon-btn" onClick={toggleSound} title={sound ? 'Order sound on' : 'Order sound off'} aria-label="Toggle order sound">
                <Icon name={sound ? 'bell' : 'bellOff'} />
              </button>
              <button className="a-icon-btn" onClick={toggleTheme} title="Switch theme" aria-label="Switch theme">
                <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
              </button>
            </div>
          </header>
          <main className="a-content">
            {tab === 'dashboard' && <Dashboard goTo={go} />}
            {tab === 'orders' && <Orders onChange={refresh} />}
            {tab === 'menu' && <MenuManager />}
            {tab === 'messages' && <Messages onChange={refresh} />}
            {tab === 'settings' && <Settings email={email} />}
          </main>
        </div>
      </div>
    </UiProvider>
  )
}
