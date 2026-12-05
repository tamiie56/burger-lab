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

    // The photo is a full-screen layer that only scales (cheap, no layout).
    // While the circle is small the photo is scaled down to just cover it, so the
    // whole burger sits inside the circle. Later it settles at full-screen size.
    const vw = window.innerWidth
    const vh = window.innerHeight
    const vmin = Math.min(vw, vh)
    const vmax = Math.max(vw, vh)
    const r0 = Math.min(230, Math.max(96, vmin * 0.19))
    const R = r0 + zoom * vmax * 0.8 // same radius the CSS clip-path uses
    const sCircle = (1.2 * 2 * R) / vmin
    const th = ((1 - zoom) * 6 * Math.PI) / 180 // photo tilt
    const sScreen = (Math.cos(th) + (vmax / vmin) * Math.sin(th)) * 1.01 + 0.06 * (1 - zoom) // + room for the small vertical offset
    el.style.setProperty('--s', Math.min(sCircle, sScreen).toFixed(4))
    el.style.setProperty('--k', ((vmax * 0.8) / r0).toFixed(3))
    setCaptionOn(cap > 0.4)
  })

  let n = 0
  return (
    <section className="zoom" ref={ref}>
      <div className="zoom__pin">
        {/* microscope-lens rim + dial ticks: sits behind the wordmark and grows with the photo circle */}
        <div className="zoom__lens" aria-hidden="true">
          <i className="zoom__dial" />
        </div>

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

        <div className="zoom__badge" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <defs>
              <path id="zoom-badge-path" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
            </defs>
            <circle cx="60" cy="60" r="60" className="zoom__badge-bg" />
            <text className="zoom__badge-text">
              <textPath href="#zoom-badge-path" textLength="276" lengthAdjust="spacing">THE ONE EVERYONE ORDERS · STEAK INSIDE ·</textPath>
            </text>
            <path d="M44 44 L76 76 M76 52 V76 H52" className="zoom__badge-arrow" />
          </svg>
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
