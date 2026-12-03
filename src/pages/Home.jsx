import { useState } from 'react'
import Hero from '../components/Hero.jsx'
import Signature from '../components/Signature.jsx'
import Press from '../components/Press.jsx'
import Location from '../components/Location.jsx'
import MenuCard from '../components/MenuCard.jsx'
import ItemModal from '../components/ItemModal.jsx'
import Marquee from '../components/Marquee.jsx'
import Reveal from '../components/Reveal.jsx'
import { Link } from '../router.jsx'
import { useMenu } from '../hooks/useMenu.js'
import { ArrowIcon } from '../components/Icons.jsx'

const promises = [
  ['Wrapped in foil', 'Every burger is grilled to order and wrapped tight so the sauce stays where it belongs — mostly.'],
  ['House sauces', 'Volcano sauce, cheese sauce and the creamy chilli dip people ask to take home.'],
  ['Pick-up or delivery', 'Order online in a minute. We confirm on WhatsApp and get cooking.'],
]

export default function Home() {
  const { data, loading } = useMenu()
  const [selected, setSelected] = useState(null)
  const popular = data?.items.filter((i) => i.popular).slice(0, 4) ?? []

  return (
    <>
      <Hero />

      <section className="section intro">
        <div className="container">
          <Reveal as="p" className="intro__statement">
            We don't do <em>neat</em>. We do big, saucy, two-handed burgers that make a mess —{' '}
            <span>and you'll love every bite.</span>
          </Reveal>
          <div className="promises">
            {promises.map(([t, d], i) => (
              <Reveal key={t} className="promise" delay={i * 100}>
                <span className="promise__n">0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section favourites">
        <div className="container">
          <div className="section-head">
            <Reveal>
              <span className="eyebrow">Most ordered</span>
              <h2>Crowd favourites</h2>
            </Reveal>
            <Link to="/menu" className="link-arrow">Full menu <ArrowIcon width={18} height={18} /></Link>
          </div>
          <div className="card-grid card-grid--4">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" />)
              : popular.map((item, i) => (
                  <Reveal key={item.id} delay={i * 90} className="card-cell">
                    <MenuCard item={item} index={i} onSelect={setSelected} />
                  </Reveal>
                ))}
          </div>
        </div>
      </section>

      <Signature />
      <Marquee items={['Messy by design', 'Extra napkins', 'Bashundhara', 'Home of the Steak Inside']} variant="yellow" reverse />
      <Press />
      <Location />

      <ItemModal item={selected} addons={data?.addons} onClose={() => setSelected(null)} />
    </>
  )
}
