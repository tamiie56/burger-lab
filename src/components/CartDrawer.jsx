import { useEffect } from 'react'
import { Link } from '../router.jsx'
import { useCart } from '../context/CartContext.jsx'
import { taka } from '../utils/format.js'
import Img from './Img.jsx'
import { BagIcon, CloseIcon, MinusIcon, PlusIcon } from './Icons.jsx'

export function CartLines({ compact = false }) {
  const { lines, setQty } = useCart()
  return (
    <ul className={`lines ${compact ? 'lines--compact' : ''}`}>
      {lines.map((l) => (
        <li key={l.key} className="line">
          <Img src={l.image} alt="" className="line__img" />
          <div className="line__info">
            <strong>{l.name}</strong>
            {l.addons.length > 0 && (
              <span className="line__addons">+ {l.addons.map((a) => a.name).join(', ')}</span>
            )}
            <span className="line__price">{taka(l.unit * l.qty)}</span>
          </div>
          <div className="qty qty--sm">
            <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease"><MinusIcon width={14} height={14} /></button>
            <span>{l.qty}</span>
            <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase"><PlusIcon width={14} height={14} /></button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function CartDrawer() {
  const { isOpen, setOpen, lines, count, subtotal } = useCart()

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, setOpen])

  return (
    <>
      <div className={`overlay ${isOpen ? 'is-open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${isOpen ? 'is-open' : ''}`} aria-label="Your order" aria-hidden={!isOpen}>
        <div className="drawer__head">
          <h2>Your order {count > 0 && <span className="muted">({count})</span>}</h2>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close cart"><CloseIcon /></button>
        </div>

        {lines.length === 0 ? (
          <div className="drawer__empty">
            <BagIcon width={40} height={40} />
            <p>The sample tray is empty.</p>
            <Link to="/menu" className="btn btn--char" onClick={() => setOpen(false)}>Browse the menu</Link>
          </div>
        ) : (
          <>
            <div className="drawer__body"><CartLines /></div>
            <div className="drawer__foot">
              <div className="row"><span>Subtotal</span><strong>{taka(subtotal)}</strong></div>
              <p className="muted small">Delivery fee calculated at checkout.</p>
              <Link to="/checkout" className="btn btn--char btn--block" onClick={() => setOpen(false)}>
                Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
