import { useCallback, useEffect, useMemo, useState } from 'react'
import { admin, uploadImage } from '../lib/backend.js'
import { resetMenuCache } from '../hooks/useMenu.js'
import { taka } from '../utils/format.js'
import { Icon } from './icons.jsx'
import { Drawer, Empty, ErrorNote, Loading, PageHead, Toggle, useUi } from './ui.jsx'

const blank = {
  id: '', name: '', category: '', description: '', price: '', image: '', badge: '',
  spicy: 0, popular: false, addons: true, available: true, sort: 0, price_verified: true,
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// ---- item editor (drawer) ----------------------------------------------------
function ItemDrawer({ state, categories, onClose, onSaved, onDelete }) {
  const { toast } = useUi()
  const [f, setF] = useState(state.item)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))

  const upload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      set('image', await uploadImage(file))
      toast('Photo uploaded')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  const save = async (e) => {
    e.preventDefault()
    setError('')
    if (!f.category) return setError('Please choose a category')
    setBusy(true)
    try {
      const id = state.isNew ? slug(f.name) : f.id
      if (!id) throw new Error('Please enter a name')
      await admin('item.save', {
        item: {
          id,
          name: f.name.trim(),
          category: f.category,
          description: f.description.trim(),
          price: Math.max(0, Math.round(Number(f.price) || 0)),
          price_verified: !!f.price_verified,
          image: f.image.trim(),
          badge: (f.badge || '').trim() || null,
          spicy: Number(f.spicy) || 0,
          popular: !!f.popular,
          addons: !!f.addons,
          available: !!f.available,
          sort: Math.round(Number(f.sort) || 0),
        },
      })
      toast(state.isNew ? 'Item added' : 'Item saved')
      onSaved()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Drawer
      open
      onClose={onClose}
      title={state.isNew ? 'Add menu item' : 'Edit item'}
      subtitle={!state.isNew && <span className="a-muted">{state.item.name}</span>}
      width={560}
      footer={
        <>
          <button className="a-btn a-btn--primary a-btn--lg" form="item-form" disabled={busy}>
            {busy ? 'Working...' : state.isNew ? 'Add item' : 'Save changes'}
          </button>
          <button className="a-btn" type="button" onClick={onClose}>Cancel</button>
          {!state.isNew && (
            <button className="a-btn a-btn--danger-text a-push" type="button" onClick={() => onDelete(state.item)}>
              <Icon name="trash" size={16} /> Delete
            </button>
          )}
        </>
      }
    >
      <form id="item-form" className="a-form" onSubmit={save}>
        <div className="a-photo">
          <div className="a-photo__box">
            {f.image ? <img src={f.image} alt="" /> : <Icon name="image" size={30} />}
          </div>
          <div className="a-photo__side">
            <label className="a-btn">
              <Icon name="download" size={16} className="a-rot" /> {f.image ? 'Replace photo' : 'Upload photo'}
              <input type="file" accept="image/*" onChange={upload} hidden />
            </label>
            <span className="a-muted a-small">JPG or PNG, up to 4 MB.</span>
          </div>
        </div>

        <label className="a-field"><span>Name</span><input value={f.name} onChange={(e) => set('name', e.target.value)} required placeholder="e.g. Steak Inside" /></label>
        <div className="a-row2">
          <label className="a-field">
            <span>Category</span>
            <select value={f.category} onChange={(e) => set('category', e.target.value)} required>
              <option value="">Choose...</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="a-field"><span>Price (Tk)</span><input type="number" min="0" value={f.price} onChange={(e) => set('price', e.target.value)} required placeholder="350" /></label>
        </div>
        <label className="a-field"><span>Description</span><textarea rows="3" value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="What makes it special?" /></label>
        <label className="a-field"><span>Photo URL (optional)</span><input value={f.image} onChange={(e) => set('image', e.target.value)} placeholder="https://..." /></label>
        <div className="a-row2">
          <label className="a-field"><span>Badge (optional)</span><input value={f.badge || ''} onChange={(e) => set('badge', e.target.value)} placeholder="People's Champ" /></label>
          <label className="a-field">
            <span>Spice level</span>
            <select value={f.spicy} onChange={(e) => set('spicy', e.target.value)}>
              <option value={0}>Not spicy</option>
              <option value={1}>Mild</option>
              <option value={2}>Medium</option>
              <option value={3}>Hot</option>
            </select>
          </label>
        </div>
        <label className="a-field"><span>Sort order (smaller shows first)</span><input type="number" value={f.sort} onChange={(e) => set('sort', e.target.value)} /></label>

        <div className="a-switches">
          <div><div><b>Available</b><span>Shown on the menu and can be ordered</span></div><Toggle checked={f.available} onChange={(v) => set('available', v)} label="Available" /></div>
          <div><div><b>Popular</b><span>Featured on the home page</span></div><Toggle checked={f.popular} onChange={(v) => set('popular', v)} label="Popular" /></div>
          <div><div><b>Allow add-ons</b><span>Extra cheese, patty and so on</span></div><Toggle checked={f.addons} onChange={(v) => set('addons', v)} label="Allow add-ons" /></div>
        </div>
        <ErrorNote>{error}</ErrorNote>
      </form>
    </Drawer>
  )
}

// ---- categories + add-ons -----------------------------------------------------
function Categories({ categories, items, reload }) {
  const { toast, confirm } = useUi()
  const [name, setName] = useState('')
  const count = (id) => items.filter((i) => i.category === id).length

  const save = async (row) => {
    try {
      await admin('category.save', { row })
      resetMenuCache()
      reload()
    } catch (e) { toast(e.message, 'error') }
  }
  const add = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    await save({ id: slug(name), name: name.trim(), sort: categories.length })
    setName('')
    toast('Category added')
  }
  const move = async (i, dir) => {
    const list = [...categories]
    const j = i + dir
    if (j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    try {
      await Promise.all(list.map((c, k) => admin('category.save', { row: { ...c, sort: k } })))
      resetMenuCache()
      reload()
    } catch (e) { toast(e.message, 'error') }
  }
  const remove = async (c) => {
    const yes = await confirm({ title: `Delete ${c.name}?`, message: 'Only empty categories can be deleted.', confirmLabel: 'Delete', danger: true })
    if (!yes) return
    try {
      await admin('category.delete', { id: c.id })
      resetMenuCache()
      reload()
      toast('Category deleted')
    } catch (e) { toast(e.message, 'error') }
  }

  return (
    <div className="a-card a-card--flush">
      <ul className="a-rows">
        {categories.map((c, i) => (
          <li key={c.id}>
            <div className="a-reorder">
              <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><Icon name="chevronLeft" size={14} className="a-up" /></button>
              <button onClick={() => move(i, 1)} disabled={i === categories.length - 1} aria-label="Move down"><Icon name="chevronRight" size={14} className="a-down" /></button>
            </div>
            <input className="a-inline" defaultValue={c.name} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== c.name && save({ ...c, name: e.target.value.trim() })} />
            <span className="a-chip">{count(c.id)} items</span>
            <button className="a-icon-btn a-icon-btn--danger" onClick={() => remove(c)} aria-label={`Delete ${c.name}`}><Icon name="trash" size={16} /></button>
          </li>
        ))}
      </ul>
      <form className="a-addrow" onSubmit={add}>
        <input placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="a-btn a-btn--primary"><Icon name="plus" size={16} /> Add category</button>
      </form>
    </div>
  )
}

function Addons({ addons, reload }) {
  const { toast, confirm } = useUi()
  const [draft, setDraft] = useState({ name: '', price: '' })

  const save = async (row) => {
    try {
      await admin('addon.save', { row })
      resetMenuCache()
      reload()
    } catch (e) { toast(e.message, 'error') }
  }
  const add = async (e) => {
    e.preventDefault()
    if (!draft.name.trim()) return
    await save({ id: slug(draft.name), name: draft.name.trim(), price: Math.max(0, Math.round(Number(draft.price) || 0)), active: true, sort: addons.length })
    setDraft({ name: '', price: '' })
    toast('Add-on added')
  }
  const remove = async (a) => {
    const yes = await confirm({ title: `Delete ${a.name}?`, confirmLabel: 'Delete', danger: true })
    if (!yes) return
    try {
      await admin('addon.delete', { id: a.id })
      resetMenuCache()
      reload()
      toast('Add-on deleted')
    } catch (e) { toast(e.message, 'error') }
  }

  return (
    <div className="a-card a-card--flush">
      <ul className="a-rows">
        {addons.map((a) => (
          <li key={a.id}>
            <input className="a-inline" defaultValue={a.name} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== a.name && save({ ...a, name: e.target.value.trim() })} />
            <div className="a-price-in">
              <span>Tk</span>
              <input type="number" min="0" defaultValue={a.price} onBlur={(e) => Number(e.target.value) !== a.price && save({ ...a, price: Math.max(0, Math.round(Number(e.target.value) || 0)) })} />
            </div>
            <Toggle checked={a.active} onChange={(v) => save({ ...a, active: v })} label={`${a.name} active`} />
            <button className="a-icon-btn a-icon-btn--danger" onClick={() => remove(a)} aria-label={`Delete ${a.name}`}><Icon name="trash" size={16} /></button>
          </li>
        ))}
      </ul>
      <form className="a-addrow" onSubmit={add}>
        <input placeholder="New add-on name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        <input className="a-addrow__price" type="number" min="0" placeholder="Price" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
        <button className="a-btn a-btn--primary"><Icon name="plus" size={16} /> Add add-on</button>
      </form>
    </div>
  )
}

// ---- page ---------------------------------------------------------------------
export default function MenuManager() {
  const { toast, confirm } = useUi()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('items')
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null)

  const load = useCallback(() => {
    admin('menu.all')
      .then((d) => { setData(d); setError('') })
      .catch((e) => setError(e.message))
  }, [])
  useEffect(() => { load() }, [load])

  const items = data?.items || []
  const categories = data?.categories || []
  const catName = (id) => categories.find((c) => c.id === id)?.name || id

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter((i) => (cat === 'all' || i.category === cat) && (!s || `${i.name} ${i.description}`.toLowerCase().includes(s)))
  }, [items, cat, q])

  const toggle = async (it) => {
    setData((d) => ({ ...d, items: d.items.map((x) => (x.id === it.id ? { ...x, available: !it.available } : x)) }))
    try {
      await admin('item.available', { id: it.id, available: !it.available })
      resetMenuCache()
      toast(it.available ? `${it.name} hidden from the menu` : `${it.name} is on the menu`)
    } catch (e) {
      toast(e.message, 'error')
      load()
    }
  }

  const remove = async (it) => {
    const yes = await confirm({
      title: `Delete ${it.name}?`,
      message: 'This cannot be undone. To take it off the menu for now, switch it off instead.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!yes) return
    try {
      await admin('item.delete', { id: it.id })
      resetMenuCache()
      setEditing(null)
      load()
      toast('Item deleted')
    } catch (e) { toast(e.message, 'error') }
  }

  return (
    <>
      <PageHead title="Menu" sub="Prices, photos and availability. Changes go live on the website within a minute.">
        <button
          className="a-btn a-btn--primary"
          onClick={() => setEditing({ item: { ...blank, category: cat !== 'all' ? cat : categories[0]?.id || '' }, isNew: true })}
          disabled={!data}
        >
          <Icon name="plus" size={16} /> Add item
        </button>
      </PageHead>
      <ErrorNote>{error}</ErrorNote>

      <div className="a-tabs" role="tablist">
        {[['items', `Items`, items.length], ['categories', 'Categories', categories.length], ['addons', 'Add-ons', data?.addons.length ?? 0]].map(([id, label, n]) => (
          <button key={id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>{label}<em>{n}</em></button>
        ))}
      </div>

      {!data ? (
        <Loading rows={4} />
      ) : tab === 'categories' ? (
        <Categories categories={categories} items={items} reload={load} />
      ) : tab === 'addons' ? (
        <Addons addons={data.addons} reload={load} />
      ) : (
        <>
          <div className="a-toolbar">
            <label className="a-search">
              <Icon name="search" size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the menu" />
            </label>
            <div className="a-chips">
              <button className={cat === 'all' ? 'is-active' : ''} onClick={() => setCat('all')}>All<em>{items.length}</em></button>
              {categories.map((c) => (
                <button key={c.id} className={cat === c.id ? 'is-active' : ''} onClick={() => setCat(c.id)}>
                  {c.name}<em>{items.filter((i) => i.category === c.id).length}</em>
                </button>
              ))}
            </div>
          </div>

          {shown.length === 0 ? (
            <Empty icon="menu" title="No items found">Try a different search, or add a new item.</Empty>
          ) : (
            <div className="a-menu">
              {shown.map((it) => (
                <article key={it.id} className={`a-mcard ${it.available ? '' : 'is-off'}`}>
                  <button className="a-mcard__img" onClick={() => setEditing({ item: { ...blank, ...it, badge: it.badge || '' }, isNew: false })} aria-label={`Edit ${it.name}`}>
                    {it.image ? <img src={it.image} alt="" loading="lazy" /> : <Icon name="image" size={30} />}
                    {it.badge && <span className="a-mcard__badge">{it.badge}</span>}
                    {it.popular && <span className="a-mcard__star"><Icon name="star" size={13} /></span>}
                    {!it.available && <span className="a-mcard__off">Hidden</span>}
                  </button>
                  <div className="a-mcard__body">
                    <div className="a-mcard__row">
                      <strong>{it.name}</strong>
                      <b>{taka(it.price)}</b>
                    </div>
                    <span className="a-muted">{catName(it.category)}</span>
                    <div className="a-mcard__foot">
                      <label className="a-mcard__toggle">
                        <Toggle checked={it.available} onChange={() => toggle(it)} label={`${it.name} available`} />
                        <span>{it.available ? 'On menu' : 'Hidden'}</span>
                      </label>
                      <button className="a-btn a-btn--sm" onClick={() => setEditing({ item: { ...blank, ...it, badge: it.badge || '' }, isNew: false })}>
                        <Icon name="edit" size={14} /> Edit
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {editing && (
        <ItemDrawer
          key={editing.item.id || 'new'}
          state={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { resetMenuCache(); setEditing(null); load() }}
          onDelete={remove}
        />
      )}
    </>
  )
}
