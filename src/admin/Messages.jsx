import { useCallback, useEffect, useMemo, useState } from 'react'
import { admin } from '../lib/backend.js'
import { Icon } from './icons.jsx'
import { Empty, ErrorNote, Loading, PageHead, ago, fullDate, initials, useUi, waNumber } from './ui.jsx'

export default function Messages({ onChange }) {
  const { toast, confirm } = useUi()
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(null)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [q, setQ] = useState('')

  const load = useCallback(() => {
    admin('messages.list')
      .then((r) => { setRows(r || []); setError('') })
      .catch((e) => setError(e.message))
  }, [])
  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [load])

  const setRead = async (m, is_read) => {
    setRows((r) => r.map((x) => (x.id === m.id ? { ...x, is_read } : x)))
    try {
      await admin('messages.read', { id: m.id, is_read })
      onChange?.()
    } catch (e) {
      toast(e.message, 'error')
      load()
    }
  }

  const open = (m) => {
    setOpenId(m.id)
    if (!m.is_read) setRead(m, true)
  }

  const remove = async (m) => {
    const yes = await confirm({ title: 'Delete this message?', message: `From ${m.name}. This cannot be undone.`, confirmLabel: 'Delete', danger: true })
    if (!yes) return
    try {
      await admin('messages.delete', { id: m.id })
      setRows((r) => r.filter((x) => x.id !== m.id))
      setOpenId(null)
      toast('Message deleted')
      onChange?.()
    } catch (e) { toast(e.message, 'error') }
  }

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (rows || []).filter((m) => (!unreadOnly || !m.is_read) && (!s || `${m.name} ${m.phone} ${m.message}`.toLowerCase().includes(s)))
  }, [rows, unreadOnly, q])

  const unread = (rows || []).filter((m) => !m.is_read).length
  const cur = (rows || []).find((m) => m.id === openId)

  return (
    <>
      <PageHead title="Messages" sub="Messages sent from the website contact form." />
      <ErrorNote>{error}</ErrorNote>
      {!rows ? (
        <Loading rows={4} />
      ) : rows.length === 0 ? (
        <Empty icon="messages" title="No messages yet">When someone uses the contact form, it shows up here.</Empty>
      ) : (
        <div className={`a-inbox ${cur ? 'has-open' : ''}`}>
          <section className="a-inbox__list">
            <div className="a-inbox__tools">
              <label className="a-search">
                <Icon name="search" size={16} />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search messages" />
              </label>
              <div className="a-seg">
                <button className={!unreadOnly ? 'is-active' : ''} onClick={() => setUnreadOnly(false)}>All</button>
                <button className={unreadOnly ? 'is-active' : ''} onClick={() => setUnreadOnly(true)}>Unread{unread > 0 ? ` (${unread})` : ''}</button>
              </div>
            </div>
            <ul>
              {shown.length === 0 && <li className="a-inbox__none">No messages match.</li>}
              {shown.map((m) => (
                <li key={m.id}>
                  <button className={`${m.id === openId ? 'is-active' : ''} ${m.is_read ? '' : 'is-unread'}`} onClick={() => open(m)}>
                    <div className="a-avatar">{initials(m.name)}</div>
                    <div className="a-inbox__meta">
                      <div><b>{m.name}</b><span>{ago(m.created_at)}</span></div>
                      <p>{m.message}</p>
                    </div>
                    {!m.is_read && <i className="a-dot" />}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="a-inbox__view">
            {!cur ? (
              <Empty icon="mail" title="Select a message">Pick a conversation on the left to read it.</Empty>
            ) : (
              <article>
                <button className="a-btn a-btn--sm a-inbox__back" onClick={() => setOpenId(null)}><Icon name="chevronLeft" size={14} /> Back</button>
                <header>
                  <div className="a-avatar a-avatar--lg">{initials(cur.name)}</div>
                  <div>
                    <h2>{cur.name}</h2>
                    <span className="a-muted">{fullDate(cur.created_at)}</span>
                  </div>
                </header>
                <div className="a-bubble">{cur.message}</div>
                <div className="a-actions-row">
                  {cur.phone && (
                    <>
                      <a className="a-btn a-btn--primary" href={`tel:${cur.phone}`}><Icon name="phone" size={16} /> Call {cur.phone}</a>
                      <a
                        className="a-btn"
                        href={`https://wa.me/${waNumber(cur.phone)}?text=${encodeURIComponent(`Hi ${cur.name.split(' ')[0]}, this is Burger Lab. `)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Icon name="whatsapp" size={16} /> Reply on WhatsApp
                      </a>
                    </>
                  )}
                  <button className="a-btn" onClick={() => setRead(cur, !cur.is_read)}>{cur.is_read ? 'Mark unread' : 'Mark read'}</button>
                  <button className="a-btn a-btn--danger-text" onClick={() => remove(cur)}><Icon name="trash" size={16} /> Delete</button>
                </div>
                {!cur.phone && <p className="a-muted a-small">No phone number was left with this message.</p>}
              </article>
            )}
          </section>
        </div>
      )}
    </>
  )
}
