import { useEffect, useState } from 'react'
import { admin } from '../lib/backend.js'
import { taka } from '../utils/format.js'

export default function Dashboard({ goTo }) {
  const [d, setD] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    admin('stats')
      .then((r) => alive && setD(r))
      .catch((e) => alive && setError(e.message))
    return () => { alive = false }
  }, [])

  if (error) return <p className="adm-error">{error}</p>
  if (!d) return <p>Loading...</p>

  const stats = [
    ['New orders', d.new_orders, () => goTo('orders'), d.new_orders > 0],
    ['Orders today', d.orders_today],
    ['Sales today', taka(d.sales_today)],
    ['Sales, last 7 days', taka(d.sales_week)],
    ['Unread messages', d.unread, () => goTo('messages'), d.unread > 0],
    ['Menu items', d.items, () => goTo('menu')],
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
