import { Link } from '../router.jsx'
import { info } from '../data/info.js'
import Img from './Img.jsx'

const layers = [
  'Two grilled chicken breast fillets',
  'Dunked in BBQ sauce',
  'House volcano sauce',
  'A flood of cheese sauce',
]

export default function Signature() {
  return (
    <section className="section">
      <div className="container split">
        <div className="split__media">
          <Img src={info.storyImage} alt="Steak Inside burger" />
        </div>
        <div className="split__text">
          <span className="eyebrow">The signature</span>
          <h2>Steak Inside</h2>
          <p className="lead">
            The burger that put us on the map. Fair warning: it drips from the first
            bite to the last. Grab extra napkins.
          </p>
          <ul className="checklist">
            {layers.map((l) => <li key={l}>{l}</li>)}
          </ul>
          <Link to="/menu" className="btn btn--dark">Order Steak Inside</Link>
        </div>
      </div>
    </section>
  )
}
