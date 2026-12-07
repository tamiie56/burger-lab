import { useCallback, useEffect, useState } from 'react'
import { admin } from '../lib/backend.js'
import { taka } from '../utils/format.js'
import { Icon } from './icons.jsx'
import { StatusBadge, Empty, ErrorNote, ago, PageHead } from './ui.jsx'

const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : String(n))
const niceMax = (v) => {
  if (v <= 0) return 1000
  const p = 10 ** Math.floor(Math.log10(v))
  return Math.ceil(v / p / 2) * 2 * p
}
const weekday = (day) => new Date(`${day}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short' })

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

function Delta({ now, before }) {
  if (!before) return <span className="a-delta a-delta--flat">no data yesterday</span>
  const pct = Math.round(((now - before) / before) * 100)
  if (pct === 0) return <span className="a-delta a-delta--flat">same as yesterday</span>
  return (
    <span className={`a-delta ${pct > 0 ? 'a-delta--up' : 'a-delta--down'}`}>
      {pct > 0 ? '▲' : '▼'} {Math.abs(pct)}% vs yesterday
    </span>
  )
}

function SalesChart({ daily }) {
  const [hover, setHover] = useState(null)
  const W = 720
  const H = 270
  const L = 46
  const R = 12
  const T = 22
  const B = 34
  const max = niceMax(Math.max(...daily.map((d) => d.sales)))
  const iw = W - L - R
  const ih = H - T - B
  const slot = iw / daily.length
  const bw = Math.min(54, slot * 0.58)
  const y = (v) => T + ih - (v / max) * ih

  return (
    <svg className="a-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sales for the last 7 days">
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={L} x2={W - R} y1={y(max * f)} y2={y(max * f)} className="a-chart__grid" />
          <text x={L - 8} y={y(max * f) + 4} textAnchor="end" className="a-chart__axis">{compact(Math.round(max * f))}</text>
        </g>
      ))}
      {daily.map((d, i) => {
        const x = L + slot * i + (slot - bw) / 2
        const isToday = i === daily.length - 1
        const h = Math.max(d.sales > 0 ? 4 : 0, (d.sales / max) * ih)
        return (
          <g key={d.day} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <rect x={L + slot * i} y={T} width={slot} height={ih} fill="transparent" />
            <rect x={x} y={T + ih - h} width={bw} height={h} rx="9" className={`a-chart__bar ${isToday ? 'is-today' : ''} ${hover === i ? 'is-hover' : ''}`} />
            {d.sales > 0 && (
              <text x={x + bw / 2} y={T + ih - h - 8} textAnchor="middle" className="a-chart__val">{compact(d.sales)}</text>
            )}
            <text x={x + bw / 2} y={H - 10} textAnchor="middle" className={`a-chart__axis ${isToday ? 'is-today' : ''}`}>{isToday ? 'Today' : weekday(d.day)}</text>
            {hover === i && (
              <g className="a-chart__tip" transform={`translate(${Math.min(Math.max(x + bw / 2 - 62, L), W - R - 124)} ${Math.max(T + ih - h - 66, 0)})`}>
                <rect width="124" height="52" rx="10" />
                <text x="12" y="21" className="a-chart__tip-t">{taka(d.sales)}</text>
                <text x="12" y="39" className="a-chart__tip-s">{d.orders} order{d.orders === 1 ? '' : 's'}</text>
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}

export default function Dashboard({ goTo }) {
  const [d, setD] = useState(null)
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    Promise.all([admin('dashboard'), admin('stats')])
      .then(([dash, st]) => { setD(dash); setStats(st); setError('') })
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [load])

  if (!d) {
    return (
      <>
        <PageHead title={`${greeting()}`} sub="Loading your numbers..." />
        <ErrorNote>{error}</ErrorNote>
        <div className="a-kpis">{[1, 2, 3, 4].map((i) => <div key={i} className="a-skel a-skel--tall" />)}</div>
      </>
    )
  }

  const today = d.daily[d.daily.length - 1]
  const yday = d.daily[d.daily.length - 2]
  const weekSales = d.daily.reduce((n, x) => n + x.sales, 0)
  const weekOrders = d.daily.reduce((n, x) => n + x.orders, 0)
  const avg = weekOrders ? Math.round(weekSales / weekOrders) : 0
  const topMax = Math.max(1, ...d.top.map((t) => t.qty))
  const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <PageHead title={greeting()} sub={`${date}. Here's how the shop is doing.`}>
        <button className="a-btn" onClick={load}><Icon name="refresh" size={16} /> Refresh</button>
      </PageHead>
      <ErrorNote>{error}</ErrorNote>

      <div className="a-kpis">
        <div className="a-kpi a-kpi--hero">
          <div className="a-kpi__top"><span>Sales today</span><div className="a-kpi__ico"><Icon name="trend" /></div></div>
          <strong>{taka(today.sales)}</strong>
          <Delta now={today.sales} before={yday.sales} />
        </div>
        <div className="a-kpi">
          <div className="a-kpi__top"><span>Orders today</span><div className="a-kpi__ico"><Icon name="orders" /></div></div>
          <strong>{today.orders}</strong>
          <Delta now={today.orders} before={yday.orders} />
        </div>
        <button className={`a-kpi a-kpi--btn ${stats.new_orders ? 'is-alert' : ''}`} onClick={() => goTo('orders')}>
          <div className="a-kpi__top"><span>New orders</span><div className="a-kpi__ico"><Icon name="bell" /></div></div>
          <strong>{stats.new_orders}</strong>
          <span className="a-delta a-delta--flat">{stats.new_orders ? 'Waiting to be confirmed' : 'All caught up'}</span>
        </button>
        <div className="a-kpi">
          <div className="a-kpi__top"><span>Avg. order, 7 days</span><div className="a-kpi__ico"><Icon name="tag" /></div></div>
          <strong>{taka(avg)}</strong>
          <span className="a-delta a-delta--flat">{weekOrders} orders, {taka(weekSales)}</span>
        </div>
      </div>

      <div className="a-grid-2">
        <section className="a-card">
          <div className="a-card__head">
            <div>
              <h3>Sales, last 7 days</h3>
              <p>Cancelled orders are not counted</p>
            </div>
            <div className="a-chip">{taka(weekSales)}</div>
          </div>
          <SalesChart daily={d.daily} />
        </section>

        <section className="a-card">
          <div className="a-card__head">
            <div>
              <h3>Best sellers</h3>
              <p>Last 30 days, by quantity</p>
            </div>
          </div>
          {d.top.length === 0 ? (
            <Empty icon="star" title="No sales yet">Best sellers appear after the first orders.</Empty>
          ) : (
            <ol className="a-rank">
              {d.top.map((t, i) => (
                <li key={t.name}>
                  <span className="a-rank__n">{i + 1}</span>
                  <div className="a-rank__body">
                    <div className="a-rank__row"><strong>{t.name}</strong><span>{t.qty} sold</span></div>
                    <div className="a-bar"><i style={{ width: `${(t.qty / topMax) * 100}%` }} /></div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section className="a-card">
        <div className="a-card__head">
          <div>
            <h3>Recent orders</h3>
            <p>The latest activity</p>
          </div>
          <button className="a-btn" onClick={() => goTo('orders')}>All orders <Icon name="arrowRight" size={16} /></button>
        </div>
        {d.recent.length === 0 ? (
          <Empty icon="orders" title="No orders yet">New orders will show up here the moment they arrive.</Empty>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr><th>Order</th><th>Customer</th><th>Type</th><th>Total</th><th>Status</th><th>When</th></tr>
              </thead>
              <tbody>
                {d.recent.map((o) => (
                  <tr key={o.id} onClick={() => goTo('orders')} className="is-click">
                    <td><strong>{o.id}</strong></td>
                    <td>{o.name}</td>
                    <td><span className="a-type"><Icon name={o.type === 'pickup' ? 'bag' : 'bike'} size={15} /> {o.type === 'pickup' ? 'Pickup' : 'Delivery'}</span></td>
                    <td>{taka(o.total)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="a-muted">{ago(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
