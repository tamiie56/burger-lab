import { useEffect, useMemo, useState } from 'react'
import MenuCard from '../components/MenuCard.jsx'
import ItemModal from '../components/ItemModal.jsx'
import { SearchIcon } from '../components/Icons.jsx'
import { useMenu } from '../hooks/useMenu.js'

export default function MenuPage() {
  const { data, loading, error } = useMenu()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(null)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    document.title = 'Menu | Burger Lab'
  }, [])

  const sections = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    return data.categories
      .map((c) => ({
        ...c,
        items: data.items.filter(
          (i) =>
            i.category === c.id &&
            (!q || i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q))
        ),
      }))
      .filter((s) => s.items.length > 0)
  }, [data, query])

  // Highlight the category currently in view
  useEffect(() => {
    if (!sections.length) return
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' }
    )
    sections.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [sections])

  const jump = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    const y = el.getBoundingClientRect().top + window.scrollY - 140
    window.scrollTo({ top: y, behavior: 'smooth' })
  }

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Order online</span>
          <h1>Our Menu</h1>
          <p className="lead">Pick your burger, add extras, and send your order straight to the kitchen.</p>
        </div>
      </header>

      <div className="menu-bar">
        <div className="container menu-bar__inner">
          <nav className="chips" aria-label="Menu categories">
            {sections.map((s) => (
              <button
                key={s.id}
                className={`chip ${active === s.id ? 'is-active' : ''}`}
                onClick={() => jump(s.id)}
              >
                {s.name}
              </button>
            ))}
          </nav>
          <label className="search">
            <SearchIcon width={18} height={18} />
            <input
              type="search"
              placeholder="Search the menu"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </div>

      <section className="section section--tight">
        <div className="container">
          {error && <p className="notice">Sorry, we couldn't load the menu. Please call us to order.</p>}
          {loading && (
            <div className="row-grid">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton skeleton--row" />)}
            </div>
          )}
          {!loading && !error && sections.length === 0 && (
            <p className="notice">No items match “{query}”.</p>
          )}
          {sections.map((s) => (
            <div key={s.id} id={s.id} className="menu-section">
              <h2>{s.name}</h2>
              <div className="row-grid">
                {s.items.map((item) => (
                  <MenuCard key={item.id} item={item} onSelect={setSelected} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ItemModal item={selected} addons={data?.addons} onClose={() => setSelected(null)} />
    </>
  )
}
