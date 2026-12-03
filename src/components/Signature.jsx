import { Link } from '../router.jsx'
import BurgerArt from './BurgerArt.jsx'
import Reveal, { useInView } from './Reveal.jsx'

const layers = [
  ['Toasted bun', 'Soft, buttered and toasted.'],
  ['Volcano sauce', 'Our house heat.'],
  ['Cheese sauce', 'Boatloads of it.'],
  ['Two chicken fillets', 'Large, grilled, dunked in BBQ.'],
]

export default function Signature() {
  const [ref, inView] = useInView({ threshold: 0.35 })

  return (
    <section className="signature" ref={ref}>
      <div className="container signature__grid">
        <div className="signature__art">
          <span className="signature__ring" aria-hidden="true" />
          <BurgerArt recipe="steak" mode="explode" exploded={inView} />
        </div>

        <div className="signature__text">
          <Reveal><span className="eyebrow eyebrow--yellow">The People's Champ</span></Reveal>
          <Reveal as="h2" delay={80}>Steak<br />Inside</Reveal>
          <Reveal as="p" delay={160} className="signature__lead">
            The burger that made Burger Lab famous. It drips from the first bite to the last — grab extra napkins.
          </Reveal>
          <ol className="layers">
            {layers.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={220 + i * 90}>
                <span className="layers__n">0{i + 1}</span>
                <div><strong>{t}</strong><span>{d}</span></div>
              </Reveal>
            ))}
          </ol>
          <Reveal delay={600}>
            <Link to="/menu" className="btn btn--yellow btn--lg">Order Steak Inside</Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
