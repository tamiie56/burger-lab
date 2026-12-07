import { useCallback, useEffect, useMemo, useState } from 'react'
import { admin } from '../lib/backend.js'
import { downloadReceipt } from '../lib/receipt.js'
import { taka } from '../utils/format.js'
import { Icon } from './icons.jsx'
import { Drawer, Empty, ErrorNote, Loading, PageHead, StatusBadge, STATUS_LABEL, ago, fullDate, initials, useUi } from './ui.jsx'

const FLOW = ['new', 'confirmed', 'preparing', 'ready', 'delivered']
const NEXT = { new: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'delivered' }
const NEXT_LABEL = { new: 'Confirm order', confirmed: 'Start preparing', preparing: 'Mark ready', ready: 'Mark delivered' }
const ACTIVE = ['new', 'confirmed', 'preparing', 'ready']

const summary = (items = []) => items.map((l) => `${l.qty}× ${l.name}`).join(', ')
const savedView = () => {
  try { return localStorage.getItem('bl-admin-orders-view') || 'board' } catch { return 'board' }
}

function OrderCard({ o, onOpen, onAdvance }) {
  return (
    <article className={`a-ocard ${o.status === 'new' ? 'is-new' : ''}`} onClick={() => onOpen(o.id)}>
      <div className="a-ocard__top">
        <strong>{o.id}</strong>
        <span className="a-muted"><Icon name="clock" size={13} /> {ago(o.created_at)}</span>
      </div>
      <div className="a-ocard__who">
        <div className="a-avatar a-avatar--sm">{initials(o.name)}</div>
        <div>
          <b>{o.name}</b>
          <span className="a-type"><Icon name={o.type === 'pickup' ? 'bag' : 'bike'} size={13} /> {o.type === 'pickup' ? 'Pickup' : 'Delivery'}</span>
        </div>
      </div>
      <p className="a-ocard__items">{summary(o.items)}</p>
      <div className="a-ocard__foot">
        <strong>{taka(o.total)}</strong>
        {NEXT[o.status] && (
          <button
            className="a-btn a-btn--sm a-btn--primary"
            onClick={(e) => { e.stopPropagation(); onAdvance(o) }}
          >
            {NEXT_LABEL[o.status]} <Icon name="arrowRight" size={14} />
          </button>
        )}
      </div>
    </article>
  )
}

export default function Orders({ onChange }) {
  const { toast, confirm } = useUi()
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [view, setView] = useState(savedView())
  const [filter, setFilter] = useState('active')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState(null)

  const load = useCallback(() => {
    admin('orders.list')
      .then((r) => { setRows(r || []); setError('') })
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [load])

  const changeView = (v) => {
    setView(v)
    try { localStorage.setItem('bl-admin-orders-view', v) } catch { /* ignore */ }
  }

  const setStatus = async (o, status) => {
    setRows((r) => r.map((x) => (x.id === o.id ? { ...x, status } : x)))
    try {
      await admin('orders.status', { id: o.id, status })
      toast(`${o.id} is now ${STATUS_LABEL[status].toLowerCase()}`)
      onChange?.()
    } catch (e) {
      toast(e.message, 'error')
      load()
    }
  }

  const cancelOrder = async (o) => {
    const yes = await confirm({
      title: `Cancel ${o.id}?`,
      message: 'The order is marked as cancelled and no longer counts in sales. Call the customer if they are expecting it.',
      confirmLabel: 'Cancel order',
      danger: true,
    })
    if (yes) setStatus(o, 'cancelled')
  }

  const deleteOrder = async (o) => {
    const yes = await confirm({
      title: `Delete ${o.id}?`,
      message: 'This removes the order for good. Use Cancel if you only want it out of the sales numbers.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!yes) return
    try {
      await admin('orders.delete', { id: o.id })
      setRows((r) => r.filter((x) => x.id !== o.id))
      setOpenId(null)
      toast('Order deleted')
      onChange?.()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const counts = useMemo(() => {
    const c = { all: 0, active: 0 }
    for (const o of rows || []) {
      c.all++
      if (ACTIVE.includes(o.status)) c.active++
      c[o.status] = (c[o.status] || 0) + 1
    }
    return c
  }, [rows])

  const searched = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return rows || []
    return (rows || []).filter((o) => `${o.id} ${o.name} ${o.phone}`.toLowerCase().includes(s))
  }, [rows, q])

  const open = (rows || []).find((o) => o.id === openId)
  const listRows = searched.filter((o) => (filter === 'all' ? true : filter === 'active' ? ACTIVE.includes(o.status) : o.status === filter))
  const tabs = ['active', 'new', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled', 'all']

  return (
    <>
      <PageHead title="Orders" sub="New orders appear here automatically.">
        <div className="a-seg" role="tablist" aria-label="View">
          <button className={view === 'board' ? 'is-active' : ''} onClick={() => changeView('board')}>Board</button>
          <button className={view === 'list' ? 'is-active' : ''} onClick={() => changeView('list')}>List</button>
        </div>
        <button className="a-btn" onClick={load}><Icon name="refresh" size={16} /> Refresh</button>
      </PageHead>
      <ErrorNote>{error}</ErrorNote>

      <div className="a-toolbar">
        <label className="a-search">
          <Icon name="search" size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by order, name or phone" />
        </label>
        {view === 'list' && (
          <div className="a-chips">
            {tabs.map((t) => (
              <button key={t} className={filter === t ? 'is-active' : ''} onClick={() => setFilter(t)}>
                {t === 'active' ? 'Active' : t === 'all' ? 'All' : STATUS_LABEL[t]}
                <em>{counts[t] || 0}</em>
              </button>
            ))}
          </div>
        )}
      </div>

      {!rows ? (
        <Loading rows={5} />
      ) : view === 'board' ? (
        <div className="a-board">
          {FLOW.map((s) => {
            const col = searched.filter((o) => o.status === s).slice(0, s === 'delivered' ? 12 : 100)
            return (
              <section key={s} className={`a-col a-col--${s}`}>
                <header>
                  <span><i />{STATUS_LABEL[s]}</span>
                  <em>{counts[s] || 0}</em>
                </header>
                <div className="a-col__body">
                  {col.length === 0 ? (
                    <div className="a-col__empty">Nothing here</div>
                  ) : (
                    col.map((o) => <OrderCard key={o.id} o={o} onOpen={setOpenId} onAdvance={(x) => setStatus(x, NEXT[x.status])} />)
                  )}
                </div>
              </section>
            )
          })}
        </div>
      ) : listRows.length === 0 ? (
        <Empty icon="orders" title="No orders here">Try another filter or search.</Empty>
      ) : (
        <div className="a-card a-card--flush">
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Placed</th><th /></tr>
              </thead>
              <tbody>
                {listRows.map((o) => (
                  <tr key={o.id} className="is-click" onClick={() => setOpenId(o.id)}>
                    <td><strong>{o.id}</strong></td>
                    <td>
                      <div className="a-cell-user">
                        <div className="a-avatar a-avatar--sm">{initials(o.name)}</div>
                        <div><b>{o.name}</b><span className="a-muted">{o.phone}</span></div>
                      </div>
                    </td>
                    <td className="a-cell-items">{summary(o.items)}</td>
                    <td><strong>{taka(o.total)}</strong></td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="a-muted">{ago(o.created_at)}</td>
                    <td className="a-cell-act">
                      {NEXT[o.status] && (
                        <button className="a-btn a-btn--sm a-btn--primary" onClick={(e) => { e.stopPropagation(); setStatus(o, NEXT[o.status]) }}>
                          {NEXT_LABEL[o.status]}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Drawer
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open?.id || ''}
        subtitle={open && <><StatusBadge status={open.status} /> <span className="a-muted">{fullDate(open.created_at)}</span></>}
        footer={
          open && (
            <>
              {NEXT[open.status] ? (
                <button className="a-btn a-btn--primary a-btn--lg" onClick={() => setStatus(open, NEXT[open.status])}>
                  {NEXT_LABEL[open.status]} <Icon name="arrowRight" size={16} />
                </button>
              ) : (
                <span className="a-muted">{open.status === 'delivered' ? 'This order is complete.' : 'This order was cancelled.'}</span>
              )}
              {ACTIVE.includes(open.status) && (
                <button className="a-btn a-btn--danger" onClick={() => cancelOrder(open)}>Cancel order</button>
              )}
            </>
          )
        }
      >
        {open && (
          <>
            <section className="a-block">
              <h4>Customer</h4>
              <div className="a-cust">
                <div className="a-avatar">{initials(open.name)}</div>
                <div>
                  <b>{open.name}</b>
                  <a href={`tel:${open.phone}`} className="a-link">{open.phone}</a>
                </div>
              </div>
              <div className="a-actions-row">
                <a className="a-btn a-btn--sm" href={`tel:${open.phone}`}><Icon name="phone" size={15} /> Call</a>
                <button className="a-btn a-btn--sm" onClick={() => navigator.clipboard?.writeText(open.phone).then(() => toast('Number copied'))}>
                  <Icon name="copy" size={15} /> Copy number
                </button>
              </div>
              <div className="a-kv">
                <span>Type</span>
                <b className="a-type"><Icon name={open.type === 'pickup' ? 'bag' : 'bike'} size={15} /> {open.type === 'pickup' ? 'Pickup' : 'Delivery'}</b>
              </div>
              {open.address && <div className="a-kv"><span>Address</span><b>{open.address}</b></div>}
              {open.note && <div className="a-note"><Icon name="messages" size={15} /> {open.note}</div>}
            </section>

            <section className="a-block">
              <h4>Items</h4>
              <ul className="a-lines">
                {(open.items || []).map((l, i) => (
                  <li key={i}>
                    <div>
                      <b>{l.qty} × {l.name}</b>
                      {l.addons?.length > 0 && <span className="a-muted">+ {l.addons.join(', ')}</span>}
                    </div>
                    <span>{taka(l.unit * l.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="a-totals">
                <div><span>Subtotal</span><span>{taka(open.subtotal)}</span></div>
                <div><span>{open.type === 'pickup' ? 'Pickup' : 'Delivery'}</span><span>{open.fee ? taka(open.fee) : 'Free'}</span></div>
                <div className="a-totals__grand"><span>Total</span><span>{taka(open.total)}</span></div>
              </div>
              <p className="a-muted a-small">Payment: cash on {open.type === 'pickup' ? 'pickup' : 'delivery'}</p>
            </section>

            <section className="a-block">
              <h4>Set status</h4>
              <div className="a-stepper">
                {FLOW.map((s) => (
                  <button key={s} className={open.status === s ? 'is-active' : FLOW.indexOf(s) < FLOW.indexOf(open.status) ? 'is-past' : ''} onClick={() => open.status !== s && setStatus(open, s)}>
                    {STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
            </section>

            <section className="a-block a-actions-row">
              <button
                className="a-btn"
                onClick={() => downloadReceipt(open).catch(() => toast('Could not create the receipt', 'error'))}
              >
                <Icon name="download" size={16} /> Download receipt
              </button>
              <button className="a-btn a-btn--danger-text" onClick={() => deleteOrder(open)}>
                <Icon name="trash" size={16} /> Delete order
              </button>
            </section>
          </>
        )}
      </Drawer>
    </>
  )
}
