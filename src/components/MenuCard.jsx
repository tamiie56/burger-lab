import Img from './Img.jsx'
import { ChiliIcon, PlusIcon } from './Icons.jsx'
import { taka } from '../utils/format.js'

export function Spice({ level }) {
  if (!level) return null
  return (
    <span className="spice" title={`Spice level ${level} of 5`}>
      {Array.from({ length: Math.min(level, 3) }).map((_, i) => <ChiliIcon key={i} />)}
      {level >= 4 && <span>Extra hot</span>}
    </span>
  )
}

// layout: "row" (menu list) or "tile" (home featured grid)
export default function MenuCard({ item, onSelect, layout = 'row' }) {
  return (
    <article className={`mcard mcard--${layout}`}>
      <button className="mcard__hit" onClick={() => onSelect(item)} aria-label={`View ${item.name}`} />
      <div className="mcard__media">
        <Img src={item.image} alt={item.name} />
        {item.badge && <span className="mcard__badge">{item.badge}</span>}
      </div>
      <div className="mcard__body">
        <div className="mcard__title">
          <h3>{item.name}</h3>
          <Spice level={item.spicy} />
        </div>
        <p>{item.description}</p>
        <div className="mcard__foot">
          <span className="price">{taka(item.price)}</span>
          <span className="add-btn" aria-hidden="true"><PlusIcon width={18} height={18} /></span>
        </div>
      </div>
    </article>
  )
}
