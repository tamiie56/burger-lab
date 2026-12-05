import { useState } from 'react'
import Hero from '../components/Hero.jsx'
import MenuList from '../components/MenuList.jsx'
import FoilStrip from '../components/FoilStrip.jsx'
import Press from '../components/Press.jsx'
import Location from '../components/Location.jsx'
import ItemModal from '../components/ItemModal.jsx'
import { useMenu } from '../hooks/useMenu.js'

export default function Home() {
  const { data, loading } = useMenu()
  const [selected, setSelected] = useState(null)
  const burgers = data?.items.filter((i) => i.category === 'burgers') ?? []

  return (
    <>
      <Hero />
      <MenuList items={burgers} loading={loading} onSelect={setSelected} />
      <FoilStrip />
      <Press />
      <Location />
      <ItemModal item={selected} addons={data?.addons} onClose={() => setSelected(null)} />
    </>
  )
}
