import { useEffect, useState } from 'react'
import { Link } from '../router.jsx'
import { info, photos } from '../data/info.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'
import { useMenu } from '../hooks/useMenu.js'
import { taka } from '../utils/format.js'
import SplitText from './SplitText.jsx'
import { ArrowIcon } from './Icons.jsx'

const SLIDE_MS = 6500
const slides = photos.hero

export default function Hero() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const status = useOpenStatus()
  const { data } = useMenu()

  useEffect(() => {
    if (paused) return
    const id = setTimeout(() => setI((n) => (n + 1) % slides.length), SLIDE_MS)
    return () => clearTimeout(id)
  }, [i, paused])

  const slide = slides[i]
  const item = data?.items.find((x) => x.id === slide.itemId)

  return (
    <section className="hero">
      <div className="hero__slides" aria-hidden="true">
        {slides.map((s, n) => (
          <div key={s.src} className={`hero__slide ${n === i ? 'is-active' : ''}`}>
            <img src={s.src} alt="" loading={n === 0 ? 'eager' : 'lazy'} fetchpriority={n === 0 ? 'high' : 'auto'} />
          </div>
        ))}
      </div>
      <div className="hero__shade" />

      <div className="container hero__inner">
        <div className="hero__content">
          <p className="hero__kicker">
            <span className={`status ${status.open ? 'is-open' : ''}`}><i />{status.open ? 'Open now' : 'Closed now'}</span>
            <span className="hero__sep" />
            <span>Bashundhara, Dhaka</span>
          </p>

          <h1 className="hero__title">
            <span className="hero__title-line"><SplitText text="Messy" delay={200} /></span>
            <span className="hero__title-line hero__title-line--serif"><SplitText text="by design." delay={520} step={35} /></span>
          </h1>

          <p className="hero__copy">
            Sauce-soaked, cheese-loaded burgers, wrapped in foil and made to drip.
            Bashundhara's home of the Steak Inside.
          </p>

          <div className="hero__cta">
            <Link to="/menu" className="btn btn--accent btn--lg">
              Order online <ArrowIcon width={18} height={18} />
            </Link>
            <Link to="/menu" className="btn btn--glass btn--lg">View menu</Link>
          </div>
        </div>

        <aside
          className="hero__now"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="hero__now-head">
            <span>Now serving</span>
            <span className="hero__count">
              {String(i + 1).padStart(2, '0')} <em>/ {String(slides.length).padStart(2, '0')}</em>
            </span>
          </div>
          <div key={i} className="hero__now-body">
            <strong>{slide.name}</strong>
            <span>{slide.note}</span>
          </div>
          <div className="hero__now-foot">
            {item ? <span className="hero__price">{taka(item.price)}</span> : <span />}
            <Link to="/menu" className="hero__now-link" aria-label={`Order ${slide.name}`}>
              Order <ArrowIcon width={16} height={16} />
            </Link>
          </div>
          <div className="hero__bars">
            {slides.map((s, n) => (
              <button
                key={s.src}
                className={`hero__bar ${n === i ? 'is-active' : ''} ${n < i ? 'is-done' : ''}`}
                onClick={() => setI(n)}
                aria-label={`Show ${s.name}`}
              >
                <span style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }} />
              </button>
            ))}
          </div>
        </aside>
      </div>

      <a href="#intro" className="hero__scroll" aria-label="Scroll down">
        <span />
      </a>

      <a href={info.phoneHref} className="hero__call">Call {info.phone}</a>
    </section>
  )
}
