import { info } from '../data/info.js'
import { DAYS, to12h } from '../utils/format.js'
import { useOpenStatus } from '../hooks/useOpenStatus.js'

export default function Location() {
  const status = useOpenStatus()
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' })).getDay()

  return (
    <section className="section section--alt" id="visit">
      <div className="container visit">
        <div className="visit__info">
          <span className="eyebrow">Visit us</span>
          <h2>Find the Lab</h2>
          <p className="lead">{info.address}<br /><span className="muted">{info.landmark}</span></p>

          <div className="hours">
            <div className={`status ${status.open ? 'is-open' : ''}`}><i /> {status.label}</div>
            <table>
              <tbody>
                {info.hours.map((h) => (
                  <tr key={h.day} className={h.day === today ? 'is-today' : ''}>
                    <td>{DAYS[h.day]}</td>
                    <td>{to12h(h.open)} – {to12h(h.close)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="btn-row">
            <a href={info.mapLink} target="_blank" rel="noreferrer" className="btn btn--dark">Get directions</a>
            <a href={info.phoneHref} className="btn btn--outline">Call us</a>
          </div>
        </div>
        <div className="visit__map">
          <iframe title="Burger Lab on Google Maps" src={info.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
    </section>
  )
}
