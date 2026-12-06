import { useEffect, useState } from 'react'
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
            <button key={id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>{label}</button>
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
