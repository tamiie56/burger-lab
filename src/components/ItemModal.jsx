import { useEffect, useState } from 'react'
import Img from './Img.jsx'
import { Spice } from './MenuCard.jsx'
import { CloseIcon, MinusIcon, PlusIcon } from './Icons.jsx'
import { useCart } from '../context/CartContext.jsx'
import { taka } from '../utils/format.js'

export default function ItemModal({ item, addons = [], onClose }) {
  const { add } = useCart()
  const [qty, setQty] = useState(1)
  const [picked, setPicked] = useState([])

  useEffect(() => {
    setQty(1)
    setPicked([])
  }, [item])

  useEffect(() => {
    if (!item) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [item, onClose])

  if (!item) return null

  const toggle = (a) =>
    setPicked((p) => (p.some((x) => x.id === a.id) ? p.filter((x) => x.id !== a.id) : [...p, a]))
  const unit = item.price + picked.reduce((s, a) => s + a.price, 0)

  const submit = () => {
    add(item, qty, picked)
    onClose()
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={item.name} onClick={onClose}>
      <div className="modal__panel" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal__close" onClick={onClose} aria-label="Close"><CloseIcon /></button>
        <div className="modal__media"><Img src={item.image} alt={item.name} /></div>
        <div className="modal__body">
          {item.badge && <span className="eyebrow">{item.badge}</span>}
          <p className="modal__spec">Specimen ID · {item.id.toUpperCase()}</p>
          <h2>{item.name}</h2>
          <Spice level={item.spicy} />
          <p className="modal__desc">{item.description}</p>

          {item.addons && addons.length > 0 && (
            <fieldset className="addons">
              <legend>Add reagents <span className="muted">Optional</span></legend>
              {addons.map((a) => (
                <label key={a.id} className="addon">
                  <input
                    type="checkbox"
                    checked={picked.some((x) => x.id === a.id)}
                    onChange={() => toggle(a)}
                  />
                  <span className="addon__name">{a.name}</span>
                  <span className="addon__price">+{taka(a.price)}</span>
                </label>
              ))}
            </fieldset>
          )}
        </div>
        <div className="modal__foot">
          <div className="qty">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease"><MinusIcon width={16} height={16} /></button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => q + 1)} aria-label="Increase"><PlusIcon width={16} height={16} /></button>
          </div>
          <button className="btn btn--char modal__add" onClick={submit}>
            Add to order <span className="btn__price">{taka(unit * qty)}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
