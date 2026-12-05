import { useState } from 'react'
import Hero from '../components/Hero.jsx'
import Marquee from '../components/Marquee.jsx'
import Method from '../components/Method.jsx'
import MenuList from '../components/MenuList.jsx'
import FoilStrip from '../components/FoilStrip.jsx'
import Press from '../components/Press.jsx'
import Location from '../components/Location.jsx'
import ItemModal from '../components/ItemModal.jsx'
import { useMenu } from '../hooks/useMenu.js'

const tape = [
  'Grilled to order',
  'Sauce level: maximum',
  'Volcano sauce, handle with care',
  'Messy by design',
  'Specimen 001: Steak Inside',
  'Wrapped in foil',
]

export default function Home() {
  const { data, loading } = useMenu()
  const [selected, setSelected] = useState(null)
  const burgers = data?.items.filter((i) => i.category === 'burgers') ?? []

  return (
    <>
      <Hero />
      <Marquee items={tape} />
      <MenuList items={burgers} loading={loading} onSelect={setSelected} />
      <Method />
      <FoilStrip />
      <Press />
      <Location />
      <ItemModal item={selected} addons={data?.addons} onClose={() => setSelected(null)} />
    </>
  )
}
