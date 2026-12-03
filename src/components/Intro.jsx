import { photos } from '../data/info.js'
import { useScrollProgress } from '../hooks/useScrollProgress.js'
import Reveal from './Reveal.jsx'

const statement =
  "We don't do neat. We do big, saucy, two-handed burgers that make a mess — and you'll love every bite."

const facts = [
  ['Wrapped in foil', 'Grilled to order, wrapped tight.'],
  ['House sauces', 'Volcano, cheese and creamy chilli.'],
  ['Pickup or delivery', 'Order online, confirmed on WhatsApp.'],
]

export default function Intro() {
  const ref = useScrollProgress()
  const words = statement.split(' ')

  return (
    <section className="intro" id="intro" ref={ref}>
      <div className="container intro__grid">
        <div className="intro__text">
          <Reveal><span className="eyebrow">Welcome to the Lab</span></Reveal>
          <p className="intro__statement" aria-label={statement}>
            {words.map((w, n) => (
              <span
                key={n}
                aria-hidden="true"
                className={w === 'neat.' ? 'is-accent' : ''}
                style={{ '--w': n / words.length }}
              >
                {w}{' '}
              </span>
            ))}
          </p>
          <ul className="facts">
            {facts.map(([t, d], n) => (
              <Reveal as="li" key={t} delay={n * 100}>
                <strong>{t}</strong>
                <span>{d}</span>
              </Reveal>
            ))}
          </ul>
        </div>

        <div className="intro__media" aria-hidden="true">
          <div className="intro__img intro__img--a"><img src={photos.intro[0]} alt="" loading="lazy" /></div>
          <div className="intro__img intro__img--b"><img src={photos.intro[1]} alt="" loading="lazy" /></div>
          <div className="intro__badge">Messy<br /><em>by design</em></div>
        </div>
      </div>
    </section>
  )
}
