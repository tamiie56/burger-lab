import { useEffect, useState } from 'react'
import { info } from '../data/info.js'
import { to12h } from '../utils/format.js'

const toMin = (t) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function compute() {
  // Always use Dhaka time, whatever the visitor's timezone
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }))
  const today = info.hours.find((h) => h.day === now.getDay())
  const mins = now.getHours() * 60 + now.getMinutes()

  if (today && mins >= toMin(today.open) && mins < toMin(today.close)) {
    return { open: true, label: `Open now · Closes ${to12h(today.close)}` }
  }
  if (today && mins < toMin(today.open)) {
    return { open: false, label: `Closed · Opens ${to12h(today.open)}` }
  }
  const tomorrow = info.hours.find((h) => h.day === (now.getDay() + 1) % 7)
  return { open: false, label: tomorrow ? `Closed · Opens tomorrow ${to12h(tomorrow.open)}` : 'Closed' }
}

export function useOpenStatus() {
  const [status, setStatus] = useState(compute)
  useEffect(() => {
    const id = setInterval(() => setStatus(compute()), 60_000)
    return () => clearInterval(id)
  }, [])
  return status
}
