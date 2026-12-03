import { info } from '../data/info.js'

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__grid-bg" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__text">
          <p className="mono tag">EXPERIMENT NO. 001 — BASHUNDHARA, DHAKA</p>
          <h1>
            Messy <span className="accent">Burgers.</span>
            <br />
            Mad Science.
          </h1>
          <p className="hero__lead">
            Bashundhara's favourite burger lab since the early days. Sauce-soaked,
            cheese-drenched, wrapped in foil and built to drip from the first bite
            to the last.
          </p>
          <div className="hero__cta">
            <a href="#menu" className="btn btn--primary">See the Menu</a>
            <a href={info.phoneHref} className="btn btn--ghost">📞 {info.phone}</a>
          </div>
          <ul className="hero__stats">
            <li><strong>15+</strong><span>Lab formulas</span></li>
            <li><strong>5/5</strong><span>Mess level</span></li>
            <li><strong>~20</strong><span>Seats, grab one</span></li>
          </ul>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="beaker">
            <div className="burger-stack">
              <div className="b-top"><i /><i /><i /><i /><i /></div>
              <div className="b-sauce" />
              <div className="b-cheese" />
              <div className="b-patty" />
              <div className="b-lettuce" />
              <div className="b-bottom" />
            </div>
            <div className="drip d1" />
            <div className="drip d2" />
            <div className="drip d3" />
          </div>
          <div className="label-chip">STEAK INSIDE · PEOPLE'S CHAMP</div>
        </div>
      </div>
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>
              STEAK INSIDE ✦ RADIATION HYBRID ✦ BIG BANG ✦ MUSHROOM CLOUD ✦ CHEESE MANIA ✦ SPICY FLAME ON ✦ LAB FRIES ✦&nbsp;
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
