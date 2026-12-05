import { useState } from 'react'
import { Link } from '../router.jsx'
import { photos } from '../data/info.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'
import { useStickyProgress, clamp01, ease } from '../hooks/useStickyProgress.js'
import Img from './Img.jsx'

// Home hero. The section is pinned while you scroll: the round burger photo
// grows until it fills the screen, the wordmark pushes back and fades,
// and the Steak Inside caption arrives.
const WORD = ['Burger', 'Lab']

export default function Hero() {
  const status = useOpenStatus()
  const [captionOn, setCaptionOn] = useState(false)

  const ref = useStickyProgress((p, el) => {
    const zoom = ease(clamp01(p / 0.62))
    const cap = clamp01((p - 0.6) / 0.25)
    el.style.setProperty('--zoom', zoom.toFixed(4))
    el.style.setProperty('--cap', cap.toFixed(4))
    setCaptionOn(cap > 0.4)
  })

  let n = 0
  return (
    <section className="zoom" ref={ref}>
      <div className="zoom__pin">
        <h1 className="zoom__word zoom__word--out" aria-label="Burger Lab">
          {WORD.map((w) => (
            <span key={w} className="zoom__line" aria-hidden="true">
              {[...w].map((ch) => (
                <span key={n} className="zoom__char" style={{ '--i': n++ }}>{ch}</span>
              ))}
            </span>
          ))}
        </h1>

        <div className="zoom__media">
          <div className="zoom__img">
            <Img src={photos.hero} alt="Steak Inside, Burger Lab's signature chicken burger" loading="eager" fetchpriority="high" />
          </div>
          {/* Same wordmark again, in mustard, only visible inside the circle */}
          <div className="zoom__word zoom__word--in" aria-hidden="true">
            {WORD.map((w, li) => (
              <span key={w} className="zoom__line">
                {[...w].map((ch, ci) => (
                  <span key={ci} className="zoom__char" style={{ '--i': li * 6 + ci }}>{ch}</span>
                ))}
              </span>
            ))}
          </div>
        </div>

        <div className={`zoom__caption ${captionOn ? 'is-on' : ''}`} aria-hidden={!captionOn}>
          <div className="container">
            <p className="zoom__kicker">The one everyone orders</p>
            <h2>Steak Inside</h2>
            <p className="zoom__text">
              Two grilled chicken breast fillets dunked in BBQ sauce, our volcano sauce
              and a flood of cheese sauce. Wrapped in foil, because it drips.
            </p>
            <Link to="/menu" className="btn btn--mustard btn--lg" tabIndex={captionOn ? 0 : -1}>
              Order Steak Inside
            </Link>
          </div>
        </div>

        <div className="zoom__meta container">
          <p>Messy burgers on Bashundhara Road, next to Jamuna Future Park.</p>
          <div className="zoom__meta-right">
            <span className={`status ${status.open ? 'is-open' : ''}`}><i />{status.label}</span>
            <Link to="/menu" className="btn btn--char">Order online</Link>
          </div>
        </div>

        <div className="zoom__hint" aria-hidden="true"><span /></div>
      </div>
    </section>
  )
}
