import { Link } from '../router.jsx'
import { photos } from '../data/info.js'
import { useScrollProgress } from '../hooks/useScrollProgress.js'
import Reveal from './Reveal.jsx'
import { ArrowIcon } from './Icons.jsx'

const layers = [
  ['01', 'Two chicken fillets', 'Large, grilled, dunked in BBQ sauce'],
  ['02', 'Volcano sauce', 'Our house heat'],
  ['03', 'Cheese sauce', 'Boatloads of it'],
  ['04', 'Wrapped in foil', 'So it drips the whole way down'],
]

export default function Signature() {
  const ref = useScrollProgress()

  return (
    <section className="signature" ref={ref}>
      <div className="signature__bg" aria-hidden="true">
        <img src={photos.signature} alt="" loading="lazy" />
      </div>
      <div className="signature__shade" />

      <div className="container signature__inner">
        <div className="signature__content">
          <Reveal><span className="eyebrow">The People's Champ</span></Reveal>
          <Reveal as="h2" delay={80} className="signature__title">
            Steak <em>Inside</em>
          </Reveal>
          <Reveal as="p" delay={160} className="signature__lead">
            The burger that made Burger Lab famous. It drips from the first bite
            to the last — grab extra napkins.
          </Reveal>
          <ul className="signature__layers">
            {layers.map(([n, t, d], k) => (
              <Reveal as="li" key={n} delay={220 + k * 90}>
                <span>{n}</span>
                <div><strong>{t}</strong><small>{d}</small></div>
              </Reveal>
            ))}
          </ul>
          <Reveal delay={600}>
            <Link to="/menu" className="btn btn--accent btn--lg">Order Steak Inside <ArrowIcon width={18} height={18} /></Link>
          </Reveal>
        </div>
      </div>

      <div className="signature__stamp" aria-hidden="true">
        <svg viewBox="0 0 200 200">
          <defs><path id="stamp-circle" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" /></defs>
          <text><textPath href="#stamp-circle">THE PEOPLE'S CHAMP • BURGER LAB • BASHUNDHARA • </textPath></text>
        </svg>
        <span>B<b>L</b></span>
      </div>
    </section>
  )
}
