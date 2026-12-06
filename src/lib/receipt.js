import { info } from '../data/info.js'

// Receipt as a downloadable PDF, built in the browser (no extra package).
// The receipt is drawn on a canvas (so any language, e.g. Bangla names, prints correctly)
// and placed on a one-page PDF.
const W = 600 // receipt width in CSS px
const SCALE = 2
const PAD = 28
const INK = '#1b1411'
const MUTE = '#6f655d'
const RED = '#c1232a'
const LINE = '#d9d2c7'
const FONT = '"Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif'

const tk = (n) => `Tk ${Number(n || 0).toLocaleString('en-US')}`

const loadLogo = () =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = '/images/logo.png'
  })

async function drawReceipt(order) {
  try {
    await Promise.all([
      document.fonts.load('400 16px "Bricolage Grotesque"'),
      document.fonts.load('700 16px "Bricolage Grotesque"'),
    ])
  } catch { /* fall back to system fonts */ }
  const logo = await loadLogo()

  const canvas = document.createElement('canvas')
  canvas.width = W * SCALE
  canvas.height = 6000 * SCALE
  const ctx = canvas.getContext('2d')
  ctx.scale(SCALE, SCALE)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, 6000)
  ctx.textBaseline = 'alphabetic'

  const font = (size, weight = 400) => { ctx.font = `${weight} ${size}px ${FONT}` }
  const text = (str, x, y, { size = 15, weight = 400, color = INK, align = 'left' } = {}) => {
    font(size, weight)
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(str, x, y)
  }
  const wrap = (str, maxWidth, size, weight = 400) => {
    font(size, weight)
    const out = []
    for (const para of String(str).split('\n')) {
      let line = ''
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const test = line ? `${line} ${word}` : word
        if (ctx.measureText(test).width > maxWidth && line) {
          out.push(line)
          line = word
        } else line = test
      }
      out.push(line)
    }
    return out
  }
  const divider = (y) => {
    ctx.strokeStyle = LINE
    ctx.lineWidth = 1
    ctx.setLineDash([5, 4])
    ctx.beginPath()
    ctx.moveTo(PAD, y)
    ctx.lineTo(W - PAD, y)
    ctx.stroke()
    ctx.setLineDash([])
  }
  const row = (label, value, y, opts = {}) => {
    text(label, PAD, y, opts)
    text(value, W - PAD, y, { ...opts, align: 'right' })
  }

  // header band (solid colour)
  ctx.fillStyle = RED
  ctx.fillRect(0, 0, W, 112)
  if (logo) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(PAD + 30, 56, 30, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(logo, PAD, 26, 60, 60)
    ctx.restore()
  }
  text('BURGER LAB', PAD + 78, 50, { size: 30, weight: 700, color: '#ffffff' })
  text(info.address, PAD + 78, 74, { size: 12.5, color: '#ffe3e1' })
  text(info.phone, PAD + 78, 93, { size: 12.5, color: '#ffe3e1' })

  let y = 150
  text(order.id, PAD, y, { size: 24, weight: 700 })
  const when = new Date(order.created_at || Date.now()).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
  })
  text(when, W - PAD, y, { size: 13, color: MUTE, align: 'right' })
  y += 24
  text(`ORDER RECEIPT · ${order.type === 'pickup' ? 'PICKUP' : 'DELIVERY'}`, PAD, y, { size: 13, weight: 700, color: RED })
  y += 22
  divider(y)

  // customer
  y += 28
  text('CUSTOMER', PAD, y, { size: 11, weight: 700, color: MUTE })
  y += 22
  text(order.name, PAD, y, { size: 17, weight: 700 })
  if (order.phone) {
    y += 22
    text(order.phone, PAD, y, { size: 15 })
  }
  if (order.address) {
    for (const l of wrap(order.address, W - PAD * 2, 14)) {
      y += 20
      text(l, PAD, y, { size: 14, color: MUTE })
    }
  }
  if (order.note) {
    for (const l of wrap(`Note: ${order.note}`, W - PAD * 2, 14)) {
      y += 20
      text(l, PAD, y, { size: 14, color: MUTE })
    }
  }
  y += 22
  divider(y)

  // items
  y += 28
  text('ITEMS', PAD, y, { size: 11, weight: 700, color: MUTE })
  for (const it of order.items) {
    y += 28
    const lines = wrap(`${it.qty} × ${it.name}`, W - PAD * 2 - 110, 16, 700)
    lines.forEach((l, i) => {
      text(l, PAD, y + i * 21, { size: 16, weight: 700 })
    })
    text(tk(it.unit * it.qty), W - PAD, y, { size: 16, align: 'right' })
    y += (lines.length - 1) * 21
    for (const a of it.addons || []) {
      y += 19
      text(`+ ${a}`, PAD + 16, y, { size: 13, color: MUTE })
    }
  }
  y += 24
  divider(y)

  // totals
  y += 30
  row('Subtotal', tk(order.subtotal), y, { size: 15 })
  y += 24
  row(order.type === 'pickup' ? 'Pickup' : 'Delivery', order.fee ? tk(order.fee) : 'Free', y, { size: 15 })
  y += 36
  row('TOTAL', tk(order.total), y, { size: 24, weight: 700, color: RED })
  y += 28
  text(`Payment: cash on ${order.type === 'pickup' ? 'pickup' : 'delivery'}`, PAD, y, { size: 13, color: MUTE })
  y += 22
  divider(y)

  // footer
  y += 30
  text('Thank you for ordering from Burger Lab!', W / 2, y, { size: 15, weight: 700, align: 'center' })

  // highlighted note: how to cancel or change (solid colours)
  y += 24
  const boxH = 62
  ctx.fillStyle = '#fdeceb'
  ctx.strokeStyle = RED
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(PAD + 10, y)
  ctx.arcTo(W - PAD, y, W - PAD, y + boxH, 10)
  ctx.arcTo(W - PAD, y + boxH, PAD, y + boxH, 10)
  ctx.arcTo(PAD, y + boxH, PAD, y, 10)
  ctx.arcTo(PAD, y, W - PAD, y, 10)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  text('To cancel or change an order, please call', W / 2, y + 25, { size: 14, weight: 700, align: 'center' })
  text(info.phone, W / 2, y + 48, { size: 19, weight: 700, color: RED, align: 'center' })
  y += boxH + 36

  const out = document.createElement('canvas')
  out.width = W * SCALE
  out.height = Math.ceil(y * SCALE)
  const octx = out.getContext('2d')
  octx.fillStyle = '#ffffff'
  octx.fillRect(0, 0, out.width, out.height)
  octx.drawImage(canvas, 0, 0)
  return out
}

// One-page PDF with the JPEG image filling the page
function pdfFromJpeg(jpeg, pxW, pxH) {
  const enc = new TextEncoder()
  const pageW = 288 // 4 inch wide
  const pageH = Math.round((pageW * pxH) / pxW)
  const content = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q`
  const parts = []
  const offsets = []
  let size = 0
  const push = (chunk) => {
    const b = typeof chunk === 'string' ? enc.encode(chunk) : chunk
    parts.push(b)
    size += b.length
  }
  const obj = (n, body) => {
    offsets[n] = size
    push(`${n} 0 obj\n`)
    for (const b of body) push(b)
    push('\nendobj\n')
  }
  push('%PDF-1.4\n')
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>'])
  obj(2, ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'])
  obj(3, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`])
  obj(4, [
    `<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    jpeg,
    '\nendstream',
  ])
  obj(5, [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`])
  const xref = size
  push('xref\n0 6\n0000000000 65535 f \n')
  for (let i = 1; i <= 5; i++) push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`)
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`)
  return new Blob(parts, { type: 'application/pdf' })
}

// order: { id, created_at?, type, name, phone?, address?, note?, items: [{name, qty, unit, addons}], subtotal, fee, total }
export async function buildReceiptPdf(order) {
  const canvas = await drawReceipt(order)
  const jpegBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92))
  const jpeg = new Uint8Array(await jpegBlob.arrayBuffer())
  return pdfFromJpeg(jpeg, canvas.width, canvas.height)
}

export async function downloadReceipt(order) {
  const blob = await buildReceiptPdf(order)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Burger-Lab-${order.id}.pdf`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
