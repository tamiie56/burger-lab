import { useState } from 'react'
import { categories, menu } from '../data/menu.js'

function SpiceMeter({ level }) {
  return (
    <span className="spice" title={`Spice level ${level}/5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <i key={i} className={i < level ? 'on' : ''} />
      ))}
    </span>
  )
}

export default function Menu() {
  const [active, setActive] = useState('All')
  const items = active === 'All' ? menu : menu.filter((m) => m.category === active)

  return (
    <section className="section menu" id="menu">
      <div className="container">
        <div className="section__head">
          <p className="mono tag">THE FORMULAS</p>
          <h2>Menu</h2>
          <div className="tabs" role="tablist">
            {categories.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={active === c}
                className={`tab ${active === c ? 'is-active' : ''}`}
                onClick={() => setActive(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="menu__grid">
          {items.map((item) => (
            <article key={item.id} className={`card ${item.signature ? 'card--signature' : ''}`}>
              <div className="card__top">
                <span className="card__emoji" aria-hidden="true">{item.emoji}</span>
                {item.badge && <span className="badge">{item.badge}</span>}
              </div>
              <h3>{item.name}</h3>
              <p className="card__desc">{item.desc}</p>
              <div className="card__foot">
                <span className="price">
                  {item.price ? `৳${item.price}` : 'Ask in store'}
                </span>
                <SpiceMeter level={item.spice} />
              </div>
            </article>
          ))}
        </div>
        <p className="note mono">* Prices are indicative and may have changed. Call for today's menu.</p>
      </div>
    </section>
  )
}
