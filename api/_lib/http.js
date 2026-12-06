export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function send(res, status, data, headers = {}) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
  res.end(JSON.stringify(data))
}

export function jsonBody(req) {
  let b = req.body
  if (typeof b === 'string') {
    try { b = JSON.parse(b) } catch { b = {} }
  }
  return b && typeof b === 'object' && !Buffer.isBuffer(b) ? b : {}
}

export async function rawBody(req, limit) {
  let b = req.body
  if (typeof b === 'string') b = Buffer.from(b)
  if (Buffer.isBuffer(b)) {
    if (b.length > limit) throw new HttpError(413, 'Image is too large (max 4 MB)')
    return b
  }
  const chunks = []
  let n = 0
  for await (const c of req) {
    n += c.length
    if (n > limit) throw new HttpError(413, 'Image is too large (max 4 MB)')
    chunks.push(c)
  }
  return Buffer.concat(chunks)
}

// Input helpers: trim + length limit, whole-number clamp
export const str = (v, max) => String(v ?? '').trim().slice(0, max)
export const int = (v, min, max) => {
  const n = Math.round(Number(v))
  if (!Number.isFinite(n)) throw new HttpError(400, 'Invalid number')
  return Math.min(max, Math.max(min, n))
}

export function handle(fn) {
  return async (req, res) => {
    try {
      await fn(req, res)
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500
      if (status === 500) console.error(e)
      send(res, status, { error: status === 500 ? (e.message || 'Server error') : e.message })
    }
  }
}
