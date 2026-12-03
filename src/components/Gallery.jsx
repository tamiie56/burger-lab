import { info, photos } from '../data/info.js'
import Reveal from './Reveal.jsx'
import Img from './Img.jsx'
import { FacebookIcon } from './Icons.jsx'

export default function Gallery() {
  return (
    <section className="section gallery">
      <div className="container">
        <div className="section-head">
          <Reveal>
            <span className="eyebrow">Straight off the grill</span>
            <h2>Made to <em>drip</em></h2>
          </Reveal>
          <a href={info.facebook} target="_blank" rel="noreferrer" className="btn btn--outline">
            <FacebookIcon width={18} height={18} /> Follow us
          </a>
        </div>
        <div className="gallery__grid">
          {photos.gallery.map((g, n) => (
            <Reveal key={g.src} className={`gallery__item gallery__item--${n + 1}`} delay={(n % 3) * 90}>
              <Img src={g.src} alt={g.alt} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
