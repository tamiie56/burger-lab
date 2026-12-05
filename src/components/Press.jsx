import { useEffect, useState } from 'react'
import { press } from '../data/info.js'

export default function Press() {
  const [i, setI] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % press.length), 6000)
    return () => clearInterval(id)
  }, [])

  return (
    <section className="press">
      <div className="container press__inner">
        <p className="press__label"><span className="lab-tag">Peer review</span> What The Daily Star published about our work</p>
        <div className="press__stage">
          {press.map((p, n) => (
            <figure key={n} className={`press__item ${n === i ? 'is-active' : ''}`} aria-hidden={n !== i}>
              <blockquote>{p.quote}</blockquote>
              <figcaption>{p.source}</figcaption>
            </figure>
          ))}
        </div>
        <div className="dots">
          {press.map((_, n) => (
            <button key={n} className={n === i ? 'is-active' : ''} onClick={() => setI(n)} aria-label={`Quote ${n + 1}`} />
          ))}
        </div>
      </div>
    </section>
  )
}
