import Reveal from './Reveal.jsx'

const steps = [
  ['Pick', "Nine burgers, one clear favourite. Start with the Steak Inside if you can't decide."],
  ['Tune it', 'Extra cheese, a second patty, more volcano sauce. Build it the way you like it.'],
  ['Grilled to order', 'Nothing waits under a lamp. Your burger goes on the grill after you order.'],
  ['Wrapped in foil', 'Handed over hot and sealed tight. Pickup or delivery, confirmed on WhatsApp.'],
]

export default function Method() {
  return (
    <section className="method" id="method">
      <div className="container">
        <Reveal className="method__head">
          <span className="label">The process</span>
          <h2 className="h2">Four steps. <em>Zero neat.</em></h2>
        </Reveal>
        <ol className="method__grid">
          {steps.map(([t, d], n) => (
            <Reveal as="li" key={t} delay={n * 110} className="step">
              <span className="step__n">{String(n + 1).padStart(2, '0')}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
