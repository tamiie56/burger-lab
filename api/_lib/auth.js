import crypto from 'node:crypto'
import { HttpError } from './http.js'

const b64 = (v) => Buffer.from(v).toString('base64url')
const TTL = 12 * 60 * 60 // seconds

function secret() {
  const s = process.env.ADMIN_SECRET
  if (!s || s.length < 16) throw new HttpError(500, 'Server is not configured: set ADMIN_SECRET (16+ characters)')
  return s
}

function mac(data) {
  return crypto.createHmac('sha256', secret()).update(data).digest('base64url')
}

export function signToken(email) {
  const head = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = b64(JSON.stringify({ email, exp: Math.floor(Date.now() / 1000) + TTL }))
  return `${head}.${body}.${mac(`${head}.${body}`)}`
}

export function verifyToken(token) {
  const parts = String(token || '').split('.')
  if (parts.length !== 3) return null
  const [head, body, sig] = parts
  const good = Buffer.from(mac(`${head}.${body}`))
  const got = Buffer.from(sig)
  if (good.length !== got.length || !crypto.timingSafeEqual(good, got)) return null
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString())
    return p.exp > Date.now() / 1000 ? p : null
  } catch {
    return null
  }
}

const hash = (v) => crypto.createHash('sha256').update(String(v)).digest()

export async function checkLogin(email, password) {
  const e = process.env.ADMIN_EMAIL
  const p = process.env.ADMIN_PASSWORD
  if (!e || !p) throw new HttpError(500, 'Server is not configured: set ADMIN_EMAIL and ADMIN_PASSWORD')
  const ok =
    crypto.timingSafeEqual(hash(String(email).trim().toLowerCase()), hash(e.trim().toLowerCase())) &&
    crypto.timingSafeEqual(hash(password), hash(p))
  if (!ok) {
    await new Promise((r) => setTimeout(r, 700)) // slow down guessing
    throw new HttpError(401, 'Wrong email or password')
  }
  return signToken(e.trim().toLowerCase())
}

export function requireAdmin(req) {
  const h = req.headers.authorization || ''
  const p = verifyToken(h.startsWith('Bearer ') ? h.slice(7) : '')
  if (!p) throw new HttpError(401, 'Session expired, please log in again')
  return p
}
