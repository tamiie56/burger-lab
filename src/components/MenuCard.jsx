import Img from './Img.jsx'
import { ChiliIcon, PlusIcon } from './Icons.jsx'
import { taka } from '../utils/format.js'
import { ElementTile } from './LabDeco.jsx'

export function Spice({ level }) {
  if (!level) return null
  return (
    <span className="spice" title={`Spice level ${level} of 5`}>
      {Array.from({ length: Math.min(level, 3) }).map((_, i) => <ChiliIcon key={i} />)}
      {level >= 4 && <span>Extra hot</span>}
    </span>
  )
}

export default function MenuCard({ item, onSelect, index = 0 }) {
  return (
    <article className="mcard" style={{ '--i': index }}>
      <button className="mcard__hit" onClick={() => onSelect(item)} aria-label={`View ${item.name}`} />
      <div className={`mcard__media mcard__media--${item.category}`}>
        <Img src={item.image} alt={item.name} />
        <ElementTile name={item.name} n={index + 1} small />
        {item.badge && <span className="sticker">{item.badge}</span>}
      </div>
      <div className="mcard__body">
        <h3>{item.name}</h3>
        <Spice level={item.spicy} />
        <p>{item.description}</p>
        <div className="mcard__foot">
          <span className="price">{taka(item.price)}</span>
          <span className="add-btn" aria-hidden="true"><PlusIcon width={18} height={18} /></span>
        </div>
      </div>
    </article>
  )
}
