import { useCallback, useEffect, useState } from 'react'
import { db, enc } from '../lib/supabase.js'
import { taka } from '../utils/format.js'

const STATUSES = ['new', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']
const ACTIVE = ['new', 'confirmed', 'preparing', 'ready']

const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })

export default function Orders() {
  const [rows, setRows] = useState(null)
  const [filter, setFilter] = useState('active')
  const [error, setError] = useState('')

  const load = useCallback(() => {
    db.select('orders', 'select=*&order=created_at.desc&limit=200', true)
      .then((r) => { setRows(r || []); setError('') })
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 20000)
    return () => clearInterval(t)
  }, [load])

  const setStatus = async (id, status) => {
    setRows((r) => r.map((o) => (o.id === id ? { ...o, status } : o)))
    try {
      await db.update('orders', `id=eq.${enc(id)}`, { status })
    } catch (e) {
      setError(e.message)
      load()
    }
  }

  const remove = async (id) => {
    if (!window.confirm(`Delete order ${id}?`)) return
    try {
      await db.remove('orders', `id=eq.${enc(id)}`)
      setRows((r) => r.filter((o) => o.id !== id))
    } catch (e) {
      setError(e.message)
    }
  }

  if (!rows) return error ? <p className="adm-error">{error}</p> : <p>Loading...</p>

  const shown = rows.filter((o) => (filter === 'all' ? true : filter === 'active' ? ACTIVE.includes(o.status) : o.status === filter))
  const count = (s) => rows.filter((o) => o.status === s).length

  return (
    <>
      <div className="adm-row">
        <h2 className="adm-h">Orders</h2>
        <button className="adm-btn" onClick={load}>Refresh</button>
      </div>
      {error && <p className="adm-error">{error}</p>}
      <div className="adm-chips">
        {['active', ...STATUSES, 'all'].map((f) => (
          <button key={f} className={filter === f ? 'is-active' : ''} onClick={() => setFilter(f)}>
            {f}{f === 'new' && count('new') ? ` (${count('new')})` : ''}
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="adm-muted">No orders here.</p>}
      <div className="adm-list">
        {shown.map((o) => (
          <article key={o.id} className={`adm-card adm-order ${o.status === 'new' ? 'is-new' : ''}`}>
            <div className="adm-row">
              <div>
                <strong>{o.id}</strong> <span className="adm-muted">{when(o.created_at)}</span>
              </div>
              <span className={`adm-badge adm-badge--${o.type}`}>{o.type}</span>
            </div>
            <p>
              <strong>{o.name}</strong> · <a href={`tel:${o.phone}`}>{o.phone}</a>
            </p>
            {o.address && <p className="adm-muted">{o.address}</p>}
            {o.note && <p className="adm-note">Note: {o.note}</p>}
            <ul className="adm-items">
              {(o.items || []).map((l, i) => (
                <li key={i}>
                  {l.qty} × {l.name}
                  {l.addons?.length ? <small> (+ {l.addons.join(', ')})</small> : null}
                  <span>{taka(l.unit * l.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="adm-row">
              <span>
                {o.fee ? `Delivery ${taka(o.fee)} · ` : ''}Total <strong>{taka(o.total)}</strong>
              </span>
              <span className="adm-actions">
                <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button className="adm-btn adm-btn--danger" onClick={() => remove(o.id)}>Delete</button>
              </span>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
