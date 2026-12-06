import { useEffect, useRef, useState } from 'react'
import { signIn, signOut, getSessionEmail, admin } from '../lib/backend.js'
import '../admin/admin.css'
import Dashboard from '../admin/Dashboard.jsx'
import Orders from '../admin/Orders.jsx'
import MenuManager from '../admin/MenuManager.jsx'
import Messages from '../admin/Messages.jsx'
import Settings from '../admin/Settings.jsx'

const TABS = [
  ['dashboard', 'Dashboard'],
  ['orders', 'Orders'],
  ['menu', 'Menu'],
  ['messages', 'Messages'],
  ['settings', 'Settings'],
]

// Short beep when a new order arrives (the browser allows it after you have clicked in the page)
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

function Login({ onDone }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    <div className="adm-center">
      <form className="adm-card adm-login" onSubmit={submit}>
        <h1>Burger Lab admin</h1>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
        {error && <p className="adm-error">{error}</p>}
        <button className="adm-btn adm-btn--primary" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </div>
  )
}

export default function Admin() {
  const [email, setEmail] = useState(getSessionEmail())
  const [ok, setOk] = useState(null) // null = checking, true = admin, false = not an admin
  const [tab, setTab] = useState('orders')
  const [fresh, setFresh] = useState(0) // new orders waiting
  const prevFresh = useRef(null)

  useEffect(() => {
    document.title = 'Admin | Burger Lab'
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

  // Watch for new orders on every tab: beep, badge on the Orders tab and in the page title
  useEffect(() => {
    if (ok !== true) return
    let alive = true
    const tick = () =>
      admin('stats')
        .then((st) => {
          if (!alive) return
          if (prevFresh.current !== null && st.new_orders > prevFresh.current) beep()
          prevFresh.current = st.new_orders
          setFresh(st.new_orders)
        })
        .catch(() => {})
    tick()
    const t = setInterval(tick, 20000)
    return () => { alive = false; clearInterval(t) }
  }, [ok])

  useEffect(() => {
    document.title = fresh ? `(${fresh}) New order | Burger Lab admin` : 'Admin | Burger Lab'
  }, [fresh])

  const logout = () => { signOut(); setEmail(null); setOk(null) }

  if (!email) return <Login onDone={setEmail} />
  if (ok === null) return <div className="adm-center"><p>Checking access...</p></div>
  if (ok instanceof Error) {
    return (
      <div className="adm-center">
        <div className="adm-card adm-login">
          <h1>Admin is not available</h1>
          <p>{ok.message}. If you are running <code>npm run dev</code>, the /api routes only work on Vercel or with <code>vercel dev</code>.</p>
          <button className="adm-btn" onClick={logout}>Sign out</button>
        </div>
      </div>
    )
  }

  return (
    <div className="adm">
      <header className="adm-top">
        <strong className="adm-brand">Burger Lab <span>admin</span></strong>
        <nav className="adm-tabs">
          {TABS.map(([id, label]) => (
            <button key={id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>{label}{id === 'orders' && fresh ? ` (${fresh})` : ''}</button>
          ))}
        </nav>
        <div className="adm-top__right">
          <a href="/" target="_blank" rel="noreferrer" className="adm-link">View site</a>
          <button className="adm-btn" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main className="adm-main">
        {tab === 'dashboard' && <Dashboard goTo={setTab} />}
        {tab === 'orders' && <Orders />}
        {tab === 'menu' && <MenuManager />}
        {tab === 'messages' && <Messages />}
        {tab === 'settings' && <Settings />}
      </main>
    </div>
  )
}
