import { useEffect } from 'react'
import { Link } from '../router.jsx'
import { info, photos } from '../data/info.js'
import PageHero from '../components/PageHero.jsx'
import Press from '../components/Press.jsx'
import Reveal from '../components/Reveal.jsx'
import ScrubText from '../components/ScrubText.jsx'
import Img from '../components/Img.jsx'

const values = [
  ['Sauce is the point', 'We call them messy burgers for a reason. Generous sauce is the recipe, not an accident.'],
  ['Grilled when you order', 'Nothing waits under a lamp. Your burger goes on the grill after you order it, then into foil.'],
  ['Our own sauces', 'Volcano sauce, cheese sauce and the creamy chilli dip people keep asking to take home.'],
]

export default function About() {
  useEffect(() => {
    document.title = 'About | Burger Lab'
  }, [])

  return (
    <>
      <PageHero eyebrow="About the lab" title="Small shop. Big burgers." image={photos.about[1]}>
        A burger shop on Bashundhara Road, right next to Jamuna Future Park.
      </PageHero>

      <section className="about-story">
        <div className="container">
          <ScrubText
            className="about-story__big"
            text="Burger Lab started as a small counter for students from the nearby universities. It stayed small. The burgers didn't."
          />
          <div className="about-story__row">
            <Reveal className="about-story__photo">
              <Img src={photos.about[0]} alt="A Burger Lab burger with fries" />
            </Reveal>
            <div className="about-story__text">
              <p>
                The menu reads like a lab notebook: Prototype, Radiation Hybrid, Big Bang,
                Mushroom Cloud. The idea behind it is simple. Honest portions, bold sauces, and
                the Steak Inside, the burger most people come back for.
              </p>
              <p>
                The space is small, so if you can't get a seat, take it away. It travels well
                in foil.
              </p>
              <div className="btn-row">
                <Link to="/menu" className="btn btn--char">See the menu</Link>
                <a href={info.facebook} target="_blank" rel="noreferrer" className="btn btn--line">
                  Follow on Facebook
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="values-band">
        <div className="container values">
          {values.map(([t, d], n) => (
            <div key={t} className="value">
              <span className="lab-tag">Protocol {String(n + 1).padStart(2, '0')}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <Press />
    </>
  )
}
