import { useEffect } from 'react'
import { Link } from '../router.jsx'
import { info } from '../data/info.js'
import Img from '../components/Img.jsx'
import Press from '../components/Press.jsx'

const values = [
  { t: 'Sauce is the point', d: 'We call them messy burgers for a reason. Generous sauce is the recipe, not an accident.' },
  { t: 'Made to order', d: 'Every burger is grilled when you order it, wrapped in foil and handed over hot.' },
  { t: 'Our own sauces', d: 'Volcano sauce, cheese sauce and the creamy chilli dip people keep asking to take home.' },
]

export default function About() {
  useEffect(() => {
    document.title = 'About | Burger Lab'
  }, [])

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Our story</span>
          <h1>A small shop with big burgers</h1>
        </div>
      </header>

      <section className="section section--tight">
        <div className="container split">
          <div className="split__text">
            <p className="lead">
              Burger Lab is a small burger shop on Bashundhara Road, next to Jamuna
              Future Park. It became a regular stop for students from the nearby
              universities, and for anyone in Dhaka who likes a burger that needs
              both hands and a stack of napkins.
            </p>
            <p>
              The menu reads like a lab notebook — Prototype, Radiation Hybrid, Big
              Bang, Mushroom Cloud — but the idea is simple: honest portions, bold
              sauces and the Steak Inside, the burger most people come back for.
            </p>
            <p>
              The space is small, so if you can't get a seat, take it away. It travels well.
            </p>
            <div className="btn-row">
              <Link to="/menu" className="btn btn--primary">See the menu</Link>
              <a href={info.facebook} target="_blank" rel="noreferrer" className="btn btn--outline">Follow on Facebook</a>
            </div>
          </div>
          <div className="split__media">
            <Img src={info.heroImage} alt="Burgers at Burger Lab" />
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <div className="values">
            {values.map((v, n) => (
              <div key={v.t} className="value">
                <span className="value__n">0{n + 1}</span>
                <h3>{v.t}</h3>
                <p>{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Press />
    </>
  )
}
