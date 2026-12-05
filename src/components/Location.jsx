import { info } from '../data/info.js'
import { DAYS, to12h } from '../utils/format.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'
import Reveal from './Reveal.jsx'
import { PinIcon } from './Icons.jsx'

export default function Location() {
  const status = useOpenStatus()
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' })).getDay()

  return (
    <section className="section visit-section" id="visit">
      <div className="container visit">
        <Reveal className="visit__info">
          <span className="lab-tag">Lab coordinates</span>
          <h2 className="visit__title">Come by the Lab</h2>
          <p className="visit__address">
            <PinIcon /> <span>{info.address}<small>{info.landmark}</small></span>
          </p>

          <div className="hours">
            <div className={`status ${status.open ? 'is-open' : ''}`}><i />{status.label}</div>
            <ul>
              {info.hours.map((h) => (
                <li key={h.day} className={h.day === today ? 'is-today' : ''}>
                  <span>{DAYS[h.day]}</span>
                  <span>{to12h(h.open)} – {to12h(h.close)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="btn-row">
            <a href={info.mapLink} target="_blank" rel="noreferrer" className="btn btn--char">Get directions</a>
            <a href={info.phoneHref} className="btn btn--line">Call us</a>
          </div>
        </Reveal>
        <Reveal className="visit__map" delay={120}>
          <iframe title="Burger Lab on Google Maps" src={info.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </Reveal>
      </div>
    </section>
  )
}
