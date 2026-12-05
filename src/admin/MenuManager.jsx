import { useCallback, useEffect, useState } from 'react'
import { db, enc, uploadImage } from '../lib/supabase.js'
import { resetMenuCache } from '../hooks/useMenu.js'
import { taka } from '../utils/format.js'

const blank = {
  id: '', name: '', category: '', description: '', price: 0, image: '', badge: '',
  spicy: 0, popular: false, addons: true, available: true, sort: 0, price_verified: true,
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

function ItemForm({ item, isNew, categories, onClose, onSaved }) {
  const [f, setF] = useState(item)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))

  const upload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      set('image', await uploadImage(file))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const id = isNew ? slug(f.id || f.name) : f.id
      if (!id) throw new Error('Please enter a name')
      if (!f.category) throw new Error('Please choose a category')
      await db.upsert('menu_items', [{
        id,
        name: f.name.trim(),
        category: f.category,
        description: f.description.trim(),
        price: Math.max(0, Math.round(Number(f.price) || 0)),
        price_verified: !!f.price_verified,
        image: f.image.trim(),
        badge: f.badge.trim() || null,
        spicy: Number(f.spicy) || 0,
        popular: !!f.popular,
        addons: !!f.addons,
        available: !!f.available,
        sort: Math.round(Number(f.sort) || 0),
      }])
      onSaved()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="adm-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="adm-card adm-form adm-modal__panel" onSubmit={save}>
        <h3>{isNew ? 'Add menu item' : `Edit ${item.name}`}</h3>
        <label>Name<input value={f.name} onChange={(e) => set('name', e.target.value)} required /></label>
        <div className="adm-grid2">
          <label>Category
            <select value={f.category} onChange={(e) => set('category', e.target.value)} required>
              <option value="">Choose...</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Price (Tk)<input type="number" min="0" value={f.price} onChange={(e) => set('price', e.target.value)} required /></label>
        </div>
        <label>Description<textarea rows="3" value={f.description} onChange={(e) => set('description', e.target.value)} /></label>
        <label>Photo URL
          <input value={f.image} onChange={(e) => set('image', e.target.value)} placeholder="https://... or upload below" />
        </label>
        <div className="adm-upload">
          {f.image && <img src={f.image} alt="" />}
          <input type="file" accept="image/*" onChange={upload} disabled={busy} />
        </div>
        <div className="adm-grid2">
          <label>Badge (optional)<input value={f.badge || ''} onChange={(e) => set('badge', e.target.value)} placeholder="People's Champ" /></label>
          <label>Spice level
            <select value={f.spicy} onChange={(e) => set('spicy', e.target.value)}>
              {[0, 1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>
        <label>Sort order (small number shows first)<input type="number" value={f.sort} onChange={(e) => set('sort', e.target.value)} /></label>
        <div className="adm-checks">
          <label className="adm-check"><input type="checkbox" checked={f.available} onChange={(e) => set('available', e.target.checked)} /> Available</label>
          <label className="adm-check"><input type="checkbox" checked={f.popular} onChange={(e) => set('popular', e.target.checked)} /> Popular (home page)</label>
          <label className="adm-check"><input type="checkbox" checked={f.addons} onChange={(e) => set('addons', e.target.checked)} /> Allow add-ons</label>
        </div>
        {error && <p className="adm-error">{error}</p>}
        <div className="adm-actions">
          <button type="button" className="adm-btn" onClick={onClose}>Cancel</button>
          <button className="adm-btn adm-btn--primary" disabled={busy}>{busy ? 'Working...' : 'Save'}</button>
        </div>
      </form>
    </div>
  )
}

// Small editable list used for both categories and add-ons
function SimpleList({ title, table, rows, withPrice, reload, onError }) {
  const [draft, setDraft] = useState({ name: '', price: 0 })

  const saveRow = async (row) => {
    try {
      await db.upsert(table, [row])
      resetMenuCache()
      reload()
    } catch (e) { onError(e.message) }
  }
  const add = async (e) => {
    e.preventDefault()
    const id = slug(draft.name)
    if (!id) return
    const row = { id, name: draft.name.trim(), sort: rows.length }
    if (withPrice) row.price = Math.max(0, Math.round(Number(draft.price) || 0))
    await saveRow(row)
    setDraft({ name: '', price: 0 })
  }
  const remove = async (r) => {
    if (!window.confirm(`Delete ${r.name}?`)) return
    try {
      await db.remove(table, `id=eq.${enc(r.id)}`)
      resetMenuCache()
      reload()
    } catch (e) { onError(e.message) }
  }

  return (
    <section className="adm-card">
      <h3>{title}</h3>
      {rows.map((r) => (
        <div key={r.id} className="adm-simple">
          <input defaultValue={r.name} onBlur={(e) => e.target.value.trim() && e.target.value !== r.name && saveRow({ ...r, name: e.target.value.trim() })} />
          {withPrice && (
            <input type="number" min="0" defaultValue={r.price} onBlur={(e) => Number(e.target.value) !== r.price && saveRow({ ...r, price: Math.max(0, Math.round(Number(e.target.value) || 0)) })} />
          )}
          {withPrice && (
            <label className="adm-check"><input type="checkbox" checked={r.active} onChange={(e) => saveRow({ ...r, active: e.target.checked })} /> on</label>
          )}
          <button className="adm-btn adm-btn--danger" onClick={() => remove(r)}>Delete</button>
        </div>
      ))}
      <form className="adm-simple" onSubmit={add}>
        <input placeholder="New name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        {withPrice && <input type="number" min="0" placeholder="Price" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />}
        <button className="adm-btn adm-btn--primary">Add</button>
      </form>
    </section>
  )
}

export default function MenuManager() {
  const [items, setItems] = useState(null)
  const [categories, setCategories] = useState([])
  const [addons, setAddons] = useState([])
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    Promise.all([
      db.select('menu_items', 'select=*&order=sort.asc,name.asc', true),
      db.select('categories', 'select=*&order=sort.asc,name.asc', true),
      db.select('addons', 'select=*&order=sort.asc,name.asc', true),
    ])
      .then(([i, c, a]) => { setItems(i || []); setCategories(c || []); setAddons(a || []); setError('') })
      .catch((e) => setError(e.message))
  }, [])
  useEffect(() => { load() }, [load])

  const toggle = async (it) => {
    setItems((r) => r.map((x) => (x.id === it.id ? { ...x, available: !it.available } : x)))
    try {
      await db.update('menu_items', `id=eq.${enc(it.id)}`, { available: !it.available })
      resetMenuCache()
    } catch (e) { setError(e.message); load() }
  }
  const remove = async (it) => {
    if (!window.confirm(`Delete ${it.name}? Hide it instead if you only want it off the menu for now.`)) return
    try {
      await db.remove('menu_items', `id=eq.${enc(it.id)}`)
      resetMenuCache()
      load()
    } catch (e) { setError(e.message) }
  }

  if (!items) return error ? <p className="adm-error">{error}</p> : <p>Loading...</p>
  const catName = (id) => categories.find((c) => c.id === id)?.name || id

  return (
    <>
      <div className="adm-row">
        <h2 className="adm-h">Menu</h2>
        <button className="adm-btn adm-btn--primary" onClick={() => setEditing({ item: { ...blank, category: categories[0]?.id || '' }, isNew: true })}>
          Add item
        </button>
      </div>
      {error && <p className="adm-error">{error}</p>}

      <div className="adm-list">
        {items.map((it) => (
          <article key={it.id} className={`adm-card adm-item ${it.available ? '' : 'is-off'}`}>
            {it.image ? <img src={it.image} alt="" loading="lazy" /> : <div className="adm-item__ph" />}
            <div className="adm-item__body">
              <strong>{it.name}</strong>
              <span className="adm-muted">{catName(it.category)} · {taka(it.price)}{it.popular ? ' · popular' : ''}</span>
            </div>
            <div className="adm-actions">
              <label className="adm-check"><input type="checkbox" checked={it.available} onChange={() => toggle(it)} /> Available</label>
              <button className="adm-btn" onClick={() => setEditing({ item: { ...blank, ...it, badge: it.badge || '' }, isNew: false })}>Edit</button>
              <button className="adm-btn adm-btn--danger" onClick={() => remove(it)}>Delete</button>
            </div>
          </article>
        ))}
      </div>

      <div className="adm-grid2 adm-gap">
        <SimpleList title="Categories" table="categories" rows={categories} reload={load} onError={setError} />
        <SimpleList title="Add-ons" table="addons" rows={addons} withPrice reload={load} onError={setError} />
      </div>

      {editing && (
        <ItemForm
          item={editing.item}
          isNew={editing.isNew}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { resetMenuCache(); setEditing(null); load() }}
        />
      )}
    </>
  )
}
