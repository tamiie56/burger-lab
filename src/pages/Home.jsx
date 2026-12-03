import { useState } from 'react'
import Hero from '../components/Hero.jsx'
import Signature from '../components/Signature.jsx'
import Press from '../components/Press.jsx'
import Location from '../components/Location.jsx'
import MenuCard from '../components/MenuCard.jsx'
import ItemModal from '../components/ItemModal.jsx'
import { Link } from '../router.jsx'
import { useMenu } from '../hooks/useMenu.js'
import { ArrowIcon } from '../components/Icons.jsx'

export default function Home() {
  const { data, loading } = useMenu()
  const [selected, setSelected] = useState(null)
  const popular = data?.items.filter((i) => i.popular).slice(0, 4) ?? []

  return (
    <>
      <Hero />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Most ordered</span>
              <h2>Crowd favourites</h2>
            </div>
            <Link to="/menu" className="link-arrow">Full menu <ArrowIcon width={18} height={18} /></Link>
          </div>
          <div className="tile-grid">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton skeleton--tile" />)
              : popular.map((item) => (
                  <MenuCard key={item.id} item={item} layout="tile" onSelect={setSelected} />
                ))}
          </div>
        </div>
      </section>

      <Signature />
      <Press />
      <Location />

      <ItemModal item={selected} addons={data?.addons} onClose={() => setSelected(null)} />
    </>
  )
}
