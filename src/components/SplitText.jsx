// Splits text into letters that rise in one after another.
export default function SplitText({ text, delay = 0, step = 45, className = '' }) {
  return (
    <span className={`split ${className}`} aria-label={text}>
      {text.split(' ').map((word, w, words) => {
        const offset = words.slice(0, w).join(' ').length + (w ? 1 : 0)
        return (
          <span key={w} className="split__word" aria-hidden="true">
            {[...word].map((ch, c) => (
              <span key={c} className="split__char" style={{ animationDelay: `${delay + (offset + c) * step}ms` }}>
                {ch}
              </span>
            ))}
          </span>
        )
      })}
    </span>
  )
}
