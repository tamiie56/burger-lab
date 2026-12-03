import { useRef } from 'react'
import { Link } from '../router.jsx'
import { taka } from '../utils/format.js'
import Img from './Img.jsx'
import Reveal from './Reveal.jsx'
import { ArrowIcon, PlusIcon } from './Icons.jsx'

// Horizontal, swipeable row of popular items
export default function Highlights({ items, loading, onSelect }) {
  const track = useRef(null)

  const scroll = (dir) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('.hl-card')
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 300) + 20), behavior: 'smooth' })
  }

  return (
    <section className="section highlights">
      <div className="container">
        <div className="section-head">
          <Reveal>
            <span className="eyebrow">Most ordered</span>
            <h2>Crowd <em>favourites</em></h2>
          </Reveal>
          <div className="section-head__actions">
            <button className="round-btn" onClick={() => scroll(-1)} aria-label="Previous">
              <ArrowIcon style={{ transform: 'rotate(180deg)' }} />
            </button>
            <button className="round-btn" onClick={() => scroll(1)} aria-label="Next"><ArrowIcon /></button>
          </div>
        </div>
      </div>

      <div className="hl-track" ref={track}>
        {loading
          ? Array.from({ length: 4 }).map((_, n) => <div key={n} className="hl-card skeleton" />)
          : items.map((item, n) => (
              <Reveal key={item.id} className="hl-card" delay={n * 80}>
                <button className="hl-card__hit" onClick={() => onSelect(item)} aria-label={`View ${item.name}`} />
                <Img src={item.image} alt={item.name} className="hl-card__img" />
                <div className="hl-card__shade" />
                {item.badge && <span className="tag">{item.badge}</span>}
                <div className="hl-card__body">
                  <span className="hl-card__n">{String(n + 1).padStart(2, '0')}</span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="hl-card__foot">
                    <span className="price">{taka(item.price)}</span>
                    <span className="add-btn" aria-hidden="true"><PlusIcon width={18} height={18} /></span>
                  </div>
                </div>
              </Reveal>
            ))}
        <Link to="/menu" className="hl-card hl-card--more">
          <span>See the<br />full menu</span>
          <ArrowIcon width={28} height={28} />
        </Link>
      </div>
    </section>
  )
}
