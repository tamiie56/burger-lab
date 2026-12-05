import Reveal from './Reveal.jsx'
import { BeakerIcon, FlameIcon, FlaskIcon, FoilIcon } from './LabDeco.jsx'

const steps = [
  [BeakerIcon, 'Pick your specimen', 'Choose a burger from the catalogue. Nine formulas, one clear favourite.'],
  [FlaskIcon, 'Add reagents', 'Extra cheese, extra patty, extra volcano sauce. Tune the formula to taste.'],
  [FlameIcon, 'Grilled to order', 'Nothing waits under a lamp. Your burger hits the grill after you order.'],
  [FoilIcon, 'Sealed in foil', 'Wrapped tight, handed over hot. Pickup or delivery, confirmed on WhatsApp.'],
]

// "How the experiment works": a four-step protocol
export default function Method() {
  return (
    <section className="method" id="method">
      <div className="container">
        <div className="method__head">
          <Reveal>
            <span className="lab-tag">Protocol</span>
            <h2 className="h2 method__title">The method</h2>
          </Reveal>
          <p>Four steps from empty stomach to messy hands. No lab coat required.</p>
        </div>

        <ol className="method__grid">
          {steps.map(([Icon, title, text], n) => (
            <Reveal as="li" key={title} delay={n * 90}>
              <div className="mstep corners">
                <span className="mstep__n">{String(n + 1).padStart(2, '0')}</span>
                <Icon className="mstep__icon" />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
