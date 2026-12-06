import { useEffect, useState } from 'react'
import PageHero from '../components/PageHero.jsx'
import { info } from '../data/info.js'
import { trackOrders } from '../lib/api.js'
import { downloadReceipt } from '../lib/receipt.js'
import { taka } from '../utils/format.js'

const STEPS = ['new', 'confirmed', 'preparing', 'ready', 'delivered']
const LABEL = {
  new: 'Received',
  confirmed: 'Confirmed',
  preparing: 'Being prepared',
  ready: 'Ready',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })

export default function Track() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [searched, setSearched] = useState('')

  const search = async (number) => {
    setBusy(true)
    setError('')
    try {
      const d = await trackOrders(number)
      setOrders(d.orders)
      setSearched(number)
    } catch (e) {
      setOrders(null)
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    document.title = 'Track your order | Burger Lab'
    let last = ''
    try { last = localStorage.getItem('bl-last-phone') || '' } catch { /* ignore */ }
    if (last) {
      setPhone(last)
      search(last)
    }
  }, [])

  const submit = (e) => {
    e.preventDefault()
    search(phone)
  }

  return (
    <>
      <PageHero small eyebrow="Your orders" title="Track order" />
      <section className="section">
        <div className="container narrow">
          <form className="form card" onSubmit={submit}>
            <div className="field">
              <label htmlFor="t-phone">Mobile number used for the order</label>
              <input id="t-phone" type="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
            </div>
            {error && <span className="error">{error}</span>}
            <button className="btn btn--char btn--block" disabled={busy}>{busy ? 'Searching...' : 'Find my orders'}</button>
          </form>

          {orders && orders.length === 0 && (
            <p className="notice track__empty">No orders found for {searched}. Check the number and try again.</p>
          )}

          <div className="track__list">
            {(orders || []).map((o) => {
              const step = STEPS.indexOf(o.status)
              return (
                <article key={o.id} className="card track__card">
                  <div className="track__head">
                    <div>
                      <strong>{o.id}</strong>
                      <span className="muted small"> · {when(o.created_at)} · {o.type === 'pickup' ? 'Pickup' : 'Delivery'}</span>
                    </div>
                    <span className={`track__chip track__chip--${o.status}`}>{LABEL[o.status] || o.status}</span>
                  </div>

                  {o.status !== 'cancelled' && (
                    <ol className="track__steps" aria-label="Order progress">
                      {STEPS.map((s, i) => (
                        <li key={s} className={i <= step ? 'is-done' : ''}>
                          <i />
                          <span>{LABEL[s]}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  <ul className="track__items">
                    {o.items.map((l, i) => (
                      <li key={i}>
                        <span>
                          {l.qty} × {l.name}
                          {l.addons?.length ? <small> (+ {l.addons.join(', ')})</small> : null}
                        </span>
                        <span>{taka(l.unit * l.qty)}</span>
                      </li>
                    ))}
                    <li><span>{o.type === 'pickup' ? 'Pickup' : 'Delivery'}</span><span>{o.fee ? taka(o.fee) : 'Free'}</span></li>
                    <li className="track__total"><span>Total</span><strong>{taka(o.total)}</strong></li>
                  </ul>

                  <button
                    type="button"
                    className="btn btn--line"
                    onClick={() => downloadReceipt({ ...o, phone: searched, address: '', note: '' }).catch(() => {})}
                  >
                    Download receipt (PDF)
                  </button>
                </article>
              )
            })}
          </div>

          {orders && (
            <p className="muted small track__cancel">
              Orders can't be cancelled online. To cancel or change an order, call{' '}
              <a href={info.phoneHref}><strong>{info.phone}</strong></a> from the same number you ordered with.
            </p>
          )}
        </div>
      </section>
    </>
  )
}
