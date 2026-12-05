import { useEffect, useState } from 'react'
import { supabaseEnabled, signIn, signOut, getSessionEmail, db } from '../lib/supabase.js'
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
    db.rpc('is_admin')
      .then((v) => alive && setOk(v === true))
      .catch(() => {
        if (!alive) return
        signOut()
        setEmail(null)
      })
    return () => { alive = false }
  }, [email])

  const logout = () => { signOut(); setEmail(null); setOk(null) }

  if (!supabaseEnabled) {
    return (
      <div className="adm-center">
        <div className="adm-card adm-login">
          <h1>Supabase is not connected</h1>
          <p>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your environment variables, then redeploy. See README.</p>
        </div>
      </div>
    )
  }
  if (!email) return <Login onDone={setEmail} />
  if (ok === null) return <div className="adm-center"><p>Checking access...</p></div>
  if (ok === false) {
    return (
      <div className="adm-center">
        <div className="adm-card adm-login">
          <h1>No admin access</h1>
          <p><strong>{email}</strong> is not in the admins list. Add it with the SQL from the README, then sign in again.</p>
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
