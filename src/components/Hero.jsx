import { useRef } from 'react'
import { Link } from '../router.jsx'
import { info } from '../data/info.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'
import Img from './Img.jsx'
import Marquee from './Marquee.jsx'
import { ArrowIcon } from './Icons.jsx'

// Floating ingredients: [className, top%, left%, parallax depth]
const bits = [
  ['bit--seed', 14, 8, 30],
  ['bit--seed', 72, 92, 22],
  ['bit--seed', 30, 88, 40],
  ['bit--seed', 62, 5, 26],
  ['bit--seed', 84, 22, 18],
]

export default function Hero() {
  const ref = useRef(null)
  const status = useOpenStatus()

  const onMove = (e) => {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }

  return (
    <section className="hero" ref={ref} onPointerMove={onMove}>
      <div className="hero__bits" aria-hidden="true">
        {bits.map(([cls, top, left, depth], i) => (
          <span
            key={i}
            className={`bit ${cls}`}
            style={{ top: `${top}%`, left: `${left}%`, '--depth': depth, animationDelay: `${i * -1.3}s` }}
          />
        ))}
      </div>

      <div className="container hero__stage">
        <p className="hero__kicker">
          <span>Bashundhara</span><span className="dot" /><span>Dhaka</span>
        </p>
        <div className="hero__type">
          <h1 className="hero__title" aria-label="Messy burgers">
            <span className="hero__line"><span>Messy</span></span>
            <span className="hero__line hero__line--accent"><span>Burgers</span></span>
          </h1>
          <div className="hero__photo">
            <span className="hero__photo-ring" aria-hidden="true" />
            <div className="hero__photo-frame">
              <Img src={info.heroImage} alt="A Burger Lab burger" loading="eager" fetchpriority="high" />
            </div>
          </div>
        </div>

        <div className="hero__badge" aria-hidden="true">
          <svg viewBox="0 0 200 200">
            <defs>
              <path id="badge-circle" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
            </defs>
            <text>
              <textPath href="#badge-circle">HOME OF THE STEAK INSIDE • MESSY BY DESIGN • </textPath>
            </text>
          </svg>
          <span className="hero__badge-core">BL</span>
        </div>
      </div>

      <div className="container hero__bottom">
        <p className="hero__copy">
          Sauce-soaked, cheese-loaded and wrapped in foil. Bashundhara's favourite messy burgers.
        </p>
        <div className="hero__cta">
          <Link to="/menu" className="btn btn--yellow btn--lg">
            Order now <ArrowIcon width={18} height={18} />
          </Link>
          <a href={info.phoneHref} className="btn btn--ghost-light btn--lg">Call {info.phone}</a>
        </div>
        <p className={`hero__status status ${status.open ? 'is-open' : ''}`}><i />{status.label}</p>
      </div>

      <Marquee
        items={['Steak Inside', 'Radiation Hybrid', 'Big Bang', 'Cheese Mania', 'Spicy Flame On', 'Lab Fries']}
        variant="dark"
      />
    </section>
  )
}
