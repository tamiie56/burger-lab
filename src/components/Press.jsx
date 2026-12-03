import { press } from '../data/info.js'

export default function Press() {
  return (
    <section className="section press">
      <div className="container">
        <p className="mono tag center">LAB REPORTS</p>
        <div className="press__grid">
          {press.map((p, i) => (
            <figure key={i} className="quote">
              <blockquote>“{p.quote}”</blockquote>
              <figcaption className="mono">— {p.source}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
