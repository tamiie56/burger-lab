import { useEffect } from 'react'
import { Link } from '../router.jsx'
import { info, photos } from '../data/info.js'
import PageHero from '../components/PageHero.jsx'
import Press from '../components/Press.jsx'
import Reveal from '../components/Reveal.jsx'
import Gallery from '../components/Gallery.jsx'
import { useScrollProgress } from '../hooks/useScrollProgress.js'

const values = [
  ['Sauce is the point', 'We call them messy burgers for a reason. Generous sauce is the recipe, not an accident.'],
  ['Made to order', 'Every burger is grilled when you order it, wrapped in foil and handed over hot.'],
  ['Our own sauces', 'Volcano sauce, cheese sauce and the creamy chilli dip people keep asking to take home.'],
]

export default function About() {
  const ref = useScrollProgress()

  useEffect(() => {
    document.title = 'About | Burger Lab'
  }, [])

  return (
    <>
      <PageHero image={photos.pages.about} eyebrow="Our story" title="Small shop. Big burgers." />

      <section className="section" ref={ref}>
        <div className="container about">
          <Reveal className="about__text">
            <p className="about__lead">
              A small burger shop on Bashundhara Road, right next to <em>Jamuna Future Park.</em>
            </p>
            <p>
              Burger Lab became a regular stop for students from the nearby universities,
              and for anyone in Dhaka who likes a burger that needs both hands and a stack
              of napkins.
            </p>
            <p>
              The menu reads like a lab notebook — Prototype, Radiation Hybrid, Big Bang,
              Mushroom Cloud — but the idea is simple: honest portions, bold sauces and the
              Steak Inside, the burger most people come back for.
            </p>
            <p>The space is small, so if you can't get a seat, take it away. It travels well.</p>
            <div className="btn-row">
              <Link to="/menu" className="btn btn--accent">See the menu</Link>
              <a href={info.facebook} target="_blank" rel="noreferrer" className="btn btn--outline">Follow on Facebook</a>
            </div>
          </Reveal>
          <div className="about__media" aria-hidden="true">
            <div className="about__img about__img--a"><img src={photos.about[0]} alt="" loading="lazy" /></div>
            <div className="about__img about__img--b"><img src={photos.about[1]} alt="" loading="lazy" /></div>
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <div className="values">
            {values.map(([t, d], i) => (
              <Reveal key={t} className="value" delay={i * 100}>
                <span className="value__n">0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Gallery />
      <Press />
    </>
  )
}
