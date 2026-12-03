import { Link } from '../router.jsx'
import { info } from '../data/info.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'
import { ArrowIcon, ClockIcon, PhoneIcon, PinIcon } from './Icons.jsx'

export default function Hero() {
  const status = useOpenStatus()

  return (
    <section className="hero">
      <div className="hero__bg" style={{ backgroundImage: `url(${info.heroImage})` }} />
      <div className="container hero__content">
        <span className="eyebrow eyebrow--light">Bashundhara, Dhaka</span>
        <h1>Messy burgers,<br />done properly.</h1>
        <p>
          Sauce-soaked, cheese-loaded burgers wrapped in foil and built to drip.
          Home of the Steak Inside.
        </p>
        <div className="hero__cta">
          <Link to="/menu" className="btn btn--primary btn--lg">Order Now <ArrowIcon width={18} height={18} /></Link>
          <Link to="/menu" className="btn btn--light btn--lg">View Menu</Link>
        </div>
      </div>

      <div className="container">
        <div className="infobar">
          <div className="infobar__item">
            <ClockIcon />
            <div><span>Today</span><strong>{status.label}</strong></div>
          </div>
          <div className="infobar__item">
            <PinIcon />
            <div><span>Find us</span><strong>{info.landmark}</strong></div>
          </div>
          <a className="infobar__item" href={info.phoneHref}>
            <PhoneIcon />
            <div><span>Call for orders</span><strong>{info.phone}</strong></div>
          </a>
        </div>
      </div>
    </section>
  )
}
