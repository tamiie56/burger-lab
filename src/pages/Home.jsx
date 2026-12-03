import { useState } from 'react'
import Hero from '../components/Hero.jsx'
import Intro from '../components/Intro.jsx'
import Highlights from '../components/Highlights.jsx'
import Signature from '../components/Signature.jsx'
import Gallery from '../components/Gallery.jsx'
import Press from '../components/Press.jsx'
import Location from '../components/Location.jsx'
import Marquee from '../components/Marquee.jsx'
import ItemModal from '../components/ItemModal.jsx'
import { useMenu } from '../hooks/useMenu.js'

export default function Home() {
  const { data, loading } = useMenu()
  const [selected, setSelected] = useState(null)
  const popular = data?.items.filter((i) => i.popular) ?? []

  return (
    <>
      <Hero />
      <Marquee items={['Steak Inside', 'Radiation Hybrid', 'Big Bang', 'Cheese Mania', 'Spicy Flame On', 'Lab Fries']} />
      <Intro />
      <Highlights items={popular} loading={loading} onSelect={setSelected} />
      <Signature />
      <Gallery />
      <Press />
      <Location />
      <ItemModal item={selected} addons={data?.addons} onClose={() => setSelected(null)} />
    </>
  )
}
