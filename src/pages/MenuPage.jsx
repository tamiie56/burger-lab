import { useEffect, useMemo, useState } from 'react'
import MenuCard from '../components/MenuCard.jsx'
import ItemModal from '../components/ItemModal.jsx'
import PageHero from '../components/PageHero.jsx'
import { SearchIcon } from '../components/Icons.jsx'
import { useMenu } from '../hooks/useMenu.js'

const SECTION_TAGS = { burgers: 'Main experiments', sides: 'Side reactions', drinks: 'Cooling solutions' }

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

  useEffect(() => {
    if (!sections.length) return
    setActive((a) => a ?? sections[0].id)
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-35% 0px -60% 0px' }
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
    const offset = document.querySelector('.menu-bar')?.getBoundingClientRect().bottom ?? 140
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset - 16, behavior: 'smooth' })
  }

  return (
    <>
      <PageHero eyebrow="Order online" title="The Menu">
        Pick your burger, add extras and send your order straight to the kitchen.
      </PageHero>

      <div className="menu-bar">
        <div className="container menu-bar__inner">
          <nav className="chips" aria-label="Menu categories">
            {sections.map((s) => (
              <button key={s.id} className={`chip ${active === s.id ? 'is-active' : ''}`} onClick={() => jump(s.id)}>
                {s.name}
                <span className="chip__count">{s.items.length}</span>
              </button>
            ))}
          </nav>
          <label className="search">
            <SearchIcon width={18} height={18} />
            <input
              type="search"
              placeholder="Search the lab catalogue…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search the menu"
            />
          </label>
        </div>
      </div>

      <section className="section section--menu">
        <div className="container">
          {error && <p className="notice">Sorry, we couldn't load the menu. Please call us to order.</p>}
          {loading && (
            <div className="card-grid card-grid--3">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" />)}
            </div>
          )}
          {!loading && !error && sections.length === 0 && <p className="notice">No items match “{query}”.</p>}
          {sections.map((s) => (
            <div key={s.id} id={s.id} className="menu-section">
              <div className="menu-section__head">
                <h2>{s.name}</h2>
                <span>{SECTION_TAGS[s.id] || 'Samples'} · {s.items.length} samples</span>
              </div>
              <div className="card-grid card-grid--3">
                {s.items.map((item, i) => (
                  <div key={item.id} className="card-cell card-cell--pop" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
                    <MenuCard item={item} index={i} onSelect={setSelected} />
                  </div>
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
