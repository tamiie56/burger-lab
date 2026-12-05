import { useEffect, useState } from 'react'
import SplitText from './SplitText.jsx'

const KEY = 'bl-intro'

function shouldSkip() {
  try {
    return sessionStorage.getItem(KEY) === '1' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

// First-visit intro: a counter runs to 100, then the curtain lifts and the hero animates in.
export default function Preloader() {
  const [show] = useState(() => !shouldSkip())
  const [n, setN] = useState(0)
  const [done, setDone] = useState(false)
  const [gone, setGone] = useState(!show)

  useEffect(() => {
    const root = document.documentElement
    if (!show) {
      root.classList.add('ready')
      return
    }
    document.body.classList.add('no-scroll')
    const timers = []
    const start = performance.now()
    const DURATION = 1700
    let raf = 0

    const finish = () => {
      timers.push(setTimeout(() => {
        setDone(true)
        document.body.classList.remove('no-scroll')
        try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
        timers.push(setTimeout(() => root.classList.add('ready'), 450))
        timers.push(setTimeout(() => setGone(true), 1200))
      }, 250))
    }
    const tick = (t) => {
      const p = Math.min(1, (t - start) / DURATION)
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else finish()
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      document.body.classList.remove('no-scroll')
    }
  }, [show])

  if (gone) return null
  return (
    <div className={`pre ${done ? 'is-done' : ''}`} aria-hidden="true">
      <div className="pre__mid">
        <img className="pre__logo" src="/images/logo.png" alt="" width="84" height="84" />
        <p className="pre__word"><SplitText text="Burger Lab" step={55} delay={200} /></p>
      </div>
      <div className="pre__foot">
        <span className="pre__n">{String(n).padStart(2, '0')}</span>
        <span className="pre__tag">Preheating the grill</span>
      </div>
    </div>
  )
}
