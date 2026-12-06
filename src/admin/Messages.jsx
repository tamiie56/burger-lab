import { useCallback, useEffect, useState } from 'react'
import { admin } from '../lib/backend.js'

const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })

export default function Messages() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    admin('messages.list')
      .then((r) => { setRows(r || []); setError('') })
      .catch((e) => setError(e.message))
  }, [])
  useEffect(() => { load() }, [load])

  const toggle = async (m) => {
    setRows((r) => r.map((x) => (x.id === m.id ? { ...x, is_read: !m.is_read } : x)))
    try { await admin('messages.read', { id: m.id, is_read: !m.is_read }) } catch (e) { setError(e.message); load() }
  }
  const remove = async (m) => {
    if (!window.confirm('Delete this message?')) return
    try {
      await admin('messages.delete', { id: m.id })
      setRows((r) => r.filter((x) => x.id !== m.id))
    } catch (e) { setError(e.message) }
  }

  if (!rows) return error ? <p className="adm-error">{error}</p> : <p>Loading...</p>
  return (
    <>
      <h2 className="adm-h">Messages</h2>
      {error && <p className="adm-error">{error}</p>}
      {rows.length === 0 && <p className="adm-muted">No messages yet.</p>}
      <div className="adm-list">
        {rows.map((m) => (
          <article key={m.id} className={`adm-card ${m.is_read ? '' : 'is-new'}`}>
            <div className="adm-row">
              <strong>{m.name}</strong>
              <span className="adm-muted">{when(m.created_at)}</span>
            </div>
            {m.phone && <p><a href={`tel:${m.phone}`}>{m.phone}</a></p>}
            <p className="adm-pre">{m.message}</p>
            <div className="adm-actions">
              <button className="adm-btn" onClick={() => toggle(m)}>{m.is_read ? 'Mark unread' : 'Mark read'}</button>
              <button className="adm-btn adm-btn--danger" onClick={() => remove(m)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
