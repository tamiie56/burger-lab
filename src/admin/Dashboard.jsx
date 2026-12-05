import { useEffect, useState } from 'react'
import { db } from '../lib/supabase.js'
import { taka } from '../utils/format.js'

const sameDay = (a, b) => a.toDateString() === b.toDateString()

export default function Dashboard({ goTo }) {
  const [orders, setOrders] = useState(null)
  const [unread, setUnread] = useState(0)
  const [items, setItems] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    Promise.all([
      db.select('orders', 'select=id,created_at,status,total&order=created_at.desc&limit=1000', true),
      db.select('messages', 'select=id&is_read=eq.false', true),
      db.select('menu_items', 'select=id', true),
    ])
      .then(([o, m, i]) => {
        if (!alive) return
        setOrders(o || [])
        setUnread((m || []).length)
        setItems((i || []).length)
      })
      .catch((e) => alive && setError(e.message))
    return () => { alive = false }
  }, [])

  if (error) return <p className="adm-error">{error}</p>
  if (!orders) return <p>Loading...</p>

  const now = new Date()
  const today = orders.filter((o) => sameDay(new Date(o.created_at), now))
  const valid = (list) => list.filter((o) => o.status !== 'cancelled')
  const sum = (list) => valid(list).reduce((n, o) => n + o.total, 0)
  const week = orders.filter((o) => now - new Date(o.created_at) < 7 * 864e5)
  const fresh = orders.filter((o) => o.status === 'new').length

  const stats = [
    ['New orders', fresh, () => goTo('orders'), fresh > 0],
    ['Orders today', valid(today).length],
    ['Sales today', taka(sum(today))],
    ['Sales, last 7 days', taka(sum(week))],
    ['Unread messages', unread, () => goTo('messages'), unread > 0],
    ['Menu items', items, () => goTo('menu')],
  ]

  return (
    <>
      <h2 className="adm-h">Overview</h2>
      <div className="adm-stats">
        {stats.map(([label, value, onClick, hot]) => (
          <button key={label} className={`adm-stat ${hot ? 'is-hot' : ''}`} onClick={onClick} disabled={!onClick}>
            <span>{label}</span>
            <strong>{value}</strong>
          </button>
        ))}
      </div>
    </>
  )
}
