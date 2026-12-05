import { useEffect } from 'react'
import { Link } from '../router.jsx'
import { info, photos } from '../data/info.js'
import PageHero from '../components/PageHero.jsx'
import Reveal from '../components/Reveal.jsx'
import ScrubText from '../components/ScrubText.jsx'
import Img from '../components/Img.jsx'

export default function About() {
  useEffect(() => {
    document.title = 'About | Burger Lab'
  }, [])

  return (
    <>
      <PageHero eyebrow="About" title="Small shop. Big burgers." bg={photos.heroes.about}>
        A burger shop on Bashundhara Road, right next to Jamuna Future Park.
      </PageHero>

      <section className="about-story">
        <div className="container">
          <ScrubText
            className="about-story__big"
            text="Burger Lab started as a small counter for students from the nearby universities. It stayed small. The burgers didn't."
          />
          <div className="about-story__row">
            <Reveal className="about-story__photo mask">
              <Img src={photos.about[0]} alt="A Burger Lab burger with fries" />
            </Reveal>
            <div className="about-story__text">
              <p>
                Honest portions, bold sauces, and the Steak Inside, the burger most people
                come back for. The space is small, so if you can't get a seat, take it away.
                It travels well in foil.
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
    </>
  )
}
