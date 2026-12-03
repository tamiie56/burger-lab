import { info } from '../data/info.js'

export default function Location() {
  return (
    <section className="section location" id="location">
      <div className="container location__inner">
        <div className="location__info">
          <p className="mono tag">FIND THE LAB</p>
          <h2>Come get messy</h2>
          <dl>
            <dt>Address</dt>
            <dd>{info.address}<br /><span className="muted">{info.landmark}</span></dd>
            <dt>Phone</dt>
            <dd><a href={info.phoneHref}>{info.phone}</a></dd>
            <dt>Hours</dt>
            <dd>{info.hours}</dd>
            <dt>Seating</dt>
            <dd>{info.seating}</dd>
          </dl>
          <div className="hero__cta">
            <a href={info.mapLink} target="_blank" rel="noreferrer" className="btn btn--primary">Get Directions</a>
            <a href={info.facebook} target="_blank" rel="noreferrer" className="btn btn--ghost">Facebook Page</a>
          </div>
        </div>
        <div className="map">
          <iframe
            title="Burger Lab location"
            src={info.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  )
}
