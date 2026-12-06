// POST /api/upload  (admin only) - stores a menu photo in Vercel Blob and returns its public URL.
// Body: the raw image bytes (content-type application/octet-stream); real type in x-file-type.
import { put } from '@vercel/blob'
import { requireAdmin } from './_lib/auth.js'
import { handle, send, rawBody, HttpError } from './_lib/http.js'

export default handle(async (req, res) => {
  if (req.method !== 'POST') throw new HttpError(405, 'Use POST')
  requireAdmin(req)
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new HttpError(500, 'Photo upload is not set up: create a Blob store in Vercel > Storage and connect it to this project. You can still paste a photo URL.')
  }
  const type = String(req.headers['x-file-type'] || '')
  if (!type.startsWith('image/')) throw new HttpError(400, 'Only images can be uploaded')
  const ext = (type.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'jpg'
  const data = await rawBody(req, 4 * 1024 * 1024)
  if (!data.length) throw new HttpError(400, 'Empty file')
  const blob = await put(`menu/photo.${ext}`, data, { access: 'public', addRandomSuffix: true, contentType: type })
  send(res, 200, { url: blob.url })
})
