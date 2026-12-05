// Small building blocks for the "Burger + Science Lab" theme.

// Periodic-table style symbol from a name: "Steak Inside" -> "Si", "Big Bang" -> "Bb"
export function symbolOf(name = '') {
  const words = name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean)
  if (words.length === 0) return '??'
  if (words.length === 1) return words[0][0].toUpperCase() + (words[0][1] || '').toLowerCase()
  return words[0][0].toUpperCase() + words[1][0].toLowerCase()
}

// A tile that looks like an element on the periodic table
export function ElementTile({ name, n, small = false, className = '' }) {
  return (
    <span className={`el ${small ? 'el--sm' : ''} ${className}`} aria-hidden="true">
      <span className="el__n">{String(n).padStart(2, '0')}</span>
      <span className="el__s">{symbolOf(name)}</span>
    </span>
  )
}

// Rising bubbles. Positions are fixed numbers (no randomness) so renders stay stable.
const BUBBLES = [
  [6, 14, 9, 0], [14, 26, 12, 2.4], [23, 10, 8, 5.1], [31, 20, 14, 1.2], [42, 12, 9, 3.6],
  [51, 30, 16, 0.6], [60, 16, 10, 4.4], [68, 24, 13, 2.0], [77, 11, 8, 5.8], [85, 22, 12, 1.6],
  [92, 15, 9, 3.2], [37, 34, 18, 6.4],
]

export function Bubbles({ count = 12, className = '' }) {
  return (
    <div className={`bubbles ${className}`} aria-hidden="true">
      {BUBBLES.slice(0, count).map(([x, s, d, delay], i) => (
        <span
          key={i}
          className="bubble"
          style={{ '--x': `${x}%`, '--s': `${s}px`, '--d': `${d}s`, '--delay': `-${delay}s` }}
        />
      ))}
    </div>
  )
}

// Line icons (same style as Icons.jsx)
const base = {
  width: 40,
  height: 40,
  viewBox: '0 0 48 48',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}
const make = (paths) => (props) => <svg {...base} {...props}>{paths}</svg>

export const FlaskIcon = make(
  <>
    <path d="M19 6h10M21 6v13L9 40a3 3 0 0 0 2.6 4.5h24.8A3 3 0 0 0 39 40L27 19V6" />
    <path d="M14 33h20" />
    <circle cx="21" cy="38" r="1.2" />
    <circle cx="28" cy="36" r="1.2" />
  </>
)
export const BeakerIcon = make(
  <>
    <path d="M12 6h24M15 6v34a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6" />
    <path d="M15 18h6M15 26h6M15 34h6" />
    <path d="M24 30c4 0 7 1 9 0" />
  </>
)
export const FlameIcon = make(
  <>
    <path d="M24 5c1 7 9 11 9 21a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 5 3 5 0-6-1-10 2-18Z" />
    <path d="M20 36a4 4 0 0 0 8 0c0-2-1-3-4-5-3 2-4 3-4 5Z" />
  </>
)
export const FoilIcon = make(
  <>
    <path d="M6 18 24 8l18 10v14L24 42 6 32V18Z" />
    <path d="M6 18l18 10 18-10M24 28v14" />
  </>
)
export const AtomIcon = make(
  <>
    <circle cx="24" cy="24" r="3" fill="currentColor" />
    <ellipse cx="24" cy="24" rx="19" ry="7.5" />
    <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)" />
    <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(120 24 24)" />
  </>
)
