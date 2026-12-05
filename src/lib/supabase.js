// Tiny Supabase client built on fetch (no extra dependency).
// Needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Without them the site still works
// from /data/menu.json and WhatsApp, and the admin panel shows a setup notice.
const URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
export const supabaseEnabled = Boolean(URL && KEY)

const SESSION_KEY = 'bl-admin-session'

function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)) } catch { return null }
}
function writeSession(s) {
  try { if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY) } catch { /* ignore */ }
}
const toSession = (d) => ({
  access_token: d.access_token,
  refresh_token: d.refresh_token,
  expires_at: Date.now() + Math.max(30, (d.expires_in || 3600) - 30) * 1000,
  email: d.user?.email || null,
})

export const getSessionEmail = () => readSession()?.email || null

export async function signIn(email, password) {
  const r = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error_description || d.msg || 'Login failed')
  const s = toSession(d)
  writeSession(s)
  return s
}

export function signOut() { writeSession(null) }

async function getToken() {
  const s = readSession()
  if (!s) return null
  if (Date.now() < s.expires_at) return s.access_token
  try {
    const r = await fetch(`${URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token }),
    })
    const d = await r.json()
    if (!r.ok) throw new Error('expired')
    const n = toSession(d)
    writeSession(n)
    return n.access_token
  } catch {
    writeSession(null)
    return null
  }
}

async function request(path, { method = 'GET', body, auth = false, prefer } = {}) {
  const token = auth ? await getToken() : null
  if (auth && !token) throw new Error('Session expired, please log in again')
  const headers = { apikey: KEY, Authorization: `Bearer ${token || KEY}` }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (prefer) headers.Prefer = prefer
  const r = await fetch(`${URL}/rest/v1/${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (!r.ok) {
    let msg = ''
    try { msg = (await r.json()).message } catch { /* ignore */ }
    throw new Error(msg || `Request failed (${r.status})`)
  }
  return r.status === 204 ? null : r.json().catch(() => null)
}

export const enc = encodeURIComponent

export const db = {
  select: (table, query = '', auth = false) => request(`${table}?${query}`, { auth }),
  insert: (table, row, auth = false) => request(table, { method: 'POST', body: row, auth, prefer: 'return=minimal' }),
  upsert: (table, rows) => request(table, { method: 'POST', body: rows, auth: true, prefer: 'resolution=merge-duplicates,return=minimal' }),
  update: (table, match, patch) => request(`${table}?${match}`, { method: 'PATCH', body: patch, auth: true, prefer: 'return=minimal' }),
  remove: (table, match) => request(`${table}?${match}`, { method: 'DELETE', auth: true, prefer: 'return=minimal' }),
  rpc: (fn) => request(`rpc/${fn}`, { method: 'POST', body: {}, auth: true }),
}

// Upload a menu photo to the public "menu" storage bucket. Returns its public URL.
export async function uploadImage(file) {
  const token = await getToken()
  if (!token) throw new Error('Session expired, please log in again')
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const r = await fetch(`${URL}/storage/v1/object/menu/${name}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${token}`, 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  })
  if (!r.ok) throw new Error('Image upload failed')
  return `${URL}/storage/v1/object/public/menu/${name}`
}
