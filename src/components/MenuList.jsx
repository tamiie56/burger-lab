import { useEffect, useRef, useState } from 'react'
import { Link } from '../router.jsx'
import { taka } from '../utils/format.js'
import { Spice } from './MenuCard.jsx'
import Img from './Img.jsx'
import Reveal from './Reveal.jsx'
import { ElementTile } from './LabDeco.jsx'

// Burgers as a big type list. On devices with a mouse, a photo of the
// hovered burger follows the cursor.
export default function MenuList({ items, loading, onSelect }) {
  const [hovered, setHovered] = useState(null)
  const preview = useRef(null)
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  useEffect(() => {
    let frame
    const tick = () => {
      const p = pos.current
      p.x += (p.tx - p.x) * 0.16
      p.y += (p.ty - p.y) * 0.16
      if (preview.current) {
        const tilt = Math.max(-10, Math.min(10, (p.tx - p.x) * 0.06))
        preview.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${tilt}deg)`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const onMove = (e) => {
    pos.current.tx = e.clientX
    pos.current.ty = e.clientY
  }

  return (
    <section className="mlist" onPointerMove={onMove}>
      <div className="container">
        <div className="mlist__head">
          <div>
            <span className="lab-tag">Lab catalogue · {items.length || 9} formulas</span>
            <Reveal as="h2" className="mask">The experiments</Reveal>
          </div>
          <p>
            Nine tested formulas, from the plain Old School to the Radiation Hybrid.
            Tap one to add it to your order.
          </p>
        </div>

        <ul className="mlist__rows" onPointerLeave={() => setHovered(null)}>
          {loading &&
            Array.from({ length: 5 }).map((_, i) => <li key={i} className="mlist__row skeleton-row" />)}
          {items.map((item, idx) => (
            <li key={item.id}>
              <button
                className={`mlist__row ${hovered && hovered.id !== item.id ? 'is-dim' : ''}`}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(item)}
                onFocus={() => setHovered(null)}
                onClick={() => onSelect(item)}
              >
                <ElementTile name={item.name} n={idx + 1} />
                <span className="mlist__thumb"><Img src={item.image} alt="" /></span>
                <span className="mlist__name">{item.name}</span>
                <span className="mlist__desc">
                  {item.description}
                  <Spice level={item.spicy} />
                </span>
                <span className="mlist__price">{taka(item.price)}</span>
                <span className="mlist__add">Add</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mlist__foot">
          <Link to="/menu" className="btn btn--mustard btn--lg">See the full menu</Link>
          <span>Side reactions, shakes and reagents (add-ons) are on the menu page.</span>
        </div>
      </div>

      <div className={`preview ${hovered ? 'is-on' : ''}`} ref={preview} aria-hidden="true">
        <div className="preview__inner">
          {items.map((item) => (
            <img
              key={item.id}
              src={item.image}
              alt=""
              loading="lazy"
              className={hovered?.id === item.id ? 'is-active' : ''}
            />
          ))}
          {hovered && <span className="preview__price">{taka(hovered.price)}</span>}
        </div>
      </div>
    </section>
  )
}
