// Talks to the /api functions (Vercel + Neon). On plain `npm run dev` the /api routes do not
// exist, so callers fall back to /data/menu.json and WhatsApp only. Use `vercel dev` to test them.
const KEY = 'bl-admin-session'
const JSON_HEADERS = { 'Content-Type': 'application/json' }

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}

export const getSessionEmail = () => read()?.email || null

export function signOut() {
  try { localStorage.removeItem(KEY) } catch { /* ignore */ }
}

async function call(url, opts) {
  const r = await fetch(url, opts)
  let data = null
  try { data = await r.json() } catch { /* not JSON (e.g. /api missing) */ }
  if (!r.ok) {
    const e = new Error((data && data.error) || `Request failed (${r.status})`)
    e.status = r.status
    throw e
  }
  if (data === null) throw new Error('API is not available')
  return data
}

export const publicGet = (r) => call(`/api/public?r=${r}`)
export const publicPost = (r, body) =>
  call(`/api/public?r=${r}`, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) })

export async function signIn(email, password) {
  const d = await call('/api/admin', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ action: 'login', email, password }),
  })
  try { localStorage.setItem(KEY, JSON.stringify({ token: d.token, email: d.email })) } catch { /* ignore */ }
  return d
}

function authed(fn) {
  const s = read()
  if (!s) throw new Error('Please log in')
  return fn(s.token).catch((e) => {
    if (e.status === 401) {
      signOut()
      window.dispatchEvent(new Event('bl-auth-expired'))
    }
    throw e
  })
}

// admin('orders.list'), admin('item.save', { item })...
export const admin = (action, payload = {}) =>
  authed((token) =>
    call('/api/admin', {
      method: 'POST',
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action, ...payload }),
    })
  )

export const uploadImage = (file) =>
  authed(async (token) => {
    const d = await call('/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/octet-stream', 'x-file-type': file.type || '' },
      body: file,
    })
    return d.url
  })
