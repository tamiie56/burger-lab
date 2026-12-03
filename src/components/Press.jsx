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
        <span className="eyebrow eyebrow--light">In the press</span>
        <blockquote key={i} className="press__quote">“{press[i].quote}”</blockquote>
        <cite>{press[i].source}</cite>
        <div className="dots">
          {press.map((_, n) => (
            <button
              key={n}
              className={n === i ? 'is-active' : ''}
              onClick={() => setI(n)}
              aria-label={`Quote ${n + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
