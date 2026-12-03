// Infinite scrolling ticker
export default function Marquee({ items, variant = 'dark', reverse = false }) {
  const row = (
    <div className="marquee__row">
      {items.map((t, i) => (
        <span key={i} className="marquee__item">
          {t}
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  )
  return (
    <div className={`marquee marquee--${variant} ${reverse ? 'marquee--reverse' : ''}`} aria-hidden="true">
      <div className="marquee__track">
        {row}
        {row}
      </div>
    </div>
  )
}
