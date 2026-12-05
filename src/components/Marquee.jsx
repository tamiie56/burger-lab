// Infinite scrolling ticker
export default function Marquee({ items, variant = 'dark', reverse = false }) {
  const row = (
    <div className="marquee__row">
      {items.map((t, i) => (
        <span key={i} className="marquee__item">
          {t}
          <i className="marquee__dot" />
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
