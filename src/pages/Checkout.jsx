import { useEffect, useState } from 'react'
import { Link } from '../router.jsx'
import { useCart } from '../context/CartContext.jsx'
import { CartLines } from '../components/CartDrawer.jsx'
import { CheckIcon } from '../components/Icons.jsx'
import PageHero from '../components/PageHero.jsx'
import { info } from '../data/info.js'
import { useSettings } from '../hooks/useSettings.js'
import { placeOrder, toItems } from '../lib/api.js'
import { downloadReceipt } from '../lib/receipt.js'
import { taka } from '../utils/format.js'

const PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/

const receiptOf = (o) => ({
  id: o.id, created_at: o.created_at, type: o.type, name: o.name, phone: o.phone, address: o.address, note: o.note,
  items: toItems(o.lines), subtotal: o.subtotal, fee: o.fee, total: o.total,
})

export default function Checkout() {
  const { lines, subtotal, clear } = useCart()
  const settings = useSettings()
  const [type, setType] = useState('delivery')
  const [form, setForm] = useState({ name: '', phone: '', address: '', note: '' })
  const [errors, setErrors] = useState({})
  const [placed, setPlaced] = useState(null)
  const [sending, setSending] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    document.title = 'Checkout | Burger Lab'
  }, [])

  const fee = type === 'delivery' ? settings.deliveryFee : 0
  const total = subtotal + fee
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (!settings.acceptingOrders || sending) return
    const err = {}
    if (!form.name.trim()) err.name = 'Please enter your name'
    if (!PHONE_RE.test(form.phone.replace(/[\s-]/g, ''))) err.phone = 'Enter a valid Bangladeshi mobile number'
    if (type === 'delivery' && !form.address.trim()) err.address = 'Please enter your delivery address'
    setErrors(err)
    setSubmitError('')
    if (Object.keys(err).length) return

    const order = {
      id: `BL-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      created_at: new Date().toISOString(),
      lines, subtotal, fee, total, type, ...form,
    }
    setSending(true)
    try {
      await placeOrder(order)
    } catch (error) {
      setSending(false)
      setSubmitError(`${error.message || 'Could not send your order'}. Please try again or call ${info.phone}.`)
      return
    }
    try { localStorage.setItem('bl-last-phone', form.phone) } catch { /* ignore */ }
    setSending(false)
    setPlaced(order)
    clear()
    window.scrollTo({ top: 0 })
    downloadReceipt(receiptOf(order)).catch(() => {}) // receipt PDF; the button below works too
  }

  if (placed) {
    return (
      <>
      <PageHero small eyebrow="Order received" title="Thank you" />
      <section className="section">
        <div className="container narrow center-text">
          <div className="success-icon"><CheckIcon width={32} height={32} /></div>
          <h2 className="h2">Thanks, {placed.name.split(' ')[0]}!</h2>
          <p className="lead">
            Your order <strong>{placed.id}</strong> ({taka(placed.total)}) has been received.
            We'll start on it right away. Your receipt was downloaded as a PDF.
          </p>
          <p className="muted small">
            You can see your order any time with your phone number on the Track page.
            To cancel, please call {info.phone} from the number you ordered with.
          </p>
          <div className="btn-row btn-row--center">
            <button type="button" className="btn btn--mustard" onClick={() => downloadReceipt(receiptOf(placed))}>Download receipt (PDF)</button>
            <Link to="/track" className="btn btn--char">Track my order</Link>
          </div>
          <div className="btn-row btn-row--center">
            <Link to="/menu" className="btn btn--line">Order more</Link>
            <a href={info.phoneHref} className="btn btn--line">Call the shop</a>
          </div>
        </div>
      </section>
      </>
    )
  }

  if (lines.length === 0) {
    return (
      <>
      <PageHero small eyebrow="Checkout" title="Your bag" />
      <section className="section">
        <div className="container narrow center-text">
          <h2 className="h2">Your bag is empty</h2>
          <p className="lead">Add something tasty from the menu first.</p>
          <Link to="/menu" className="btn btn--char">Browse the menu</Link>
        </div>
      </section>
      </>
    )
  }

  return (
    <>
    <PageHero small eyebrow="Almost there" title="Checkout" />
    <section className="section">
      <div className="container">
        <div className="checkout">
          <form className="form card" onSubmit={submit} noValidate>
            <div className="segmented" role="radiogroup" aria-label="Order type">
              {['delivery', 'pickup'].map((t) => (
                <button
                  type="button"
                  key={t}
                  role="radio"
                  aria-checked={type === t}
                  className={type === t ? 'is-active' : ''}
                  onClick={() => setType(t)}
                >
                  {t === 'delivery' ? 'Delivery' : 'Pickup'}
                </button>
              ))}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input id="name" name="name" value={form.name} onChange={update} autoComplete="name" />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>
              <div className="field">
                <label htmlFor="phone">Mobile number</label>
                <input id="phone" name="phone" type="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={update} autoComplete="tel" />
                {errors.phone && <span className="error">{errors.phone}</span>}
              </div>
            </div>

            {type === 'delivery' ? (
              <div className="field">
                <label htmlFor="address">Delivery address</label>
                <textarea id="address" name="address" rows="3" placeholder="House, road, block, area" value={form.address} onChange={update} />
                {errors.address && <span className="error">{errors.address}</span>}
              </div>
            ) : (
              <p className="notice">Pick up from: {info.address}</p>
            )}

            <div className="field">
              <label htmlFor="note">Order note <span className="muted">(optional)</span></label>
              <input id="note" name="note" placeholder="Less spicy, no onions…" value={form.note} onChange={update} />
            </div>

            {!settings.acceptingOrders && (
              <p className="notice">We are not taking online orders right now. Please call {info.phone}.</p>
            )}
            <p className="muted small">Payment: cash on {type === 'delivery' ? 'delivery' : 'pickup'}.</p>
            {submitError && <p className="error">{submitError}</p>}
            <button className="btn btn--char btn--block btn--lg" disabled={!settings.acceptingOrders || sending}>
              {sending ? 'Sending...' : 'Place order'} <span className="btn__price">{taka(total)}</span>
            </button>
          </form>

          <aside className="summary card">
            <h2>Order summary</h2>
            <CartLines compact />
            <div className="summary__totals">
              <div className="row"><span>Subtotal</span><span>{taka(subtotal)}</span></div>
              <div className="row"><span>{type === 'delivery' ? 'Delivery' : 'Pickup'}</span><span>{fee ? taka(fee) : 'Free'}</span></div>
              <div className="row row--total"><span>Total</span><strong>{taka(total)}</strong></div>
            </div>
          </aside>
        </div>
      </div>
    </section>
    </>
  )
}
