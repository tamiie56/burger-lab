// Illustrated burger built from SVG layers.
// mode: "drop"   -> layers fall in and stack (hero)
//       "explode"-> layers spread apart when `exploded` is true (signature section)
//       "static" -> no animation (fallback images)

const C = {
  bun: '#F2A23A',
  bunDark: '#D9822A',
  seed: '#FFF1CF',
  lettuce: '#7CC242',
  cheese: '#FFC21A',
  patty: '#5A2D18',
  pattyDark: '#3E1D0F',
  red: '#E0301E',
  fillet: '#C98232',
  filletDark: '#9C5E1F',
  bbq: '#6B2A12',
}

const seeds = [
  [120, 52, -20], [160, 30, 10], [205, 22, -5], [250, 34, 15], [290, 56, 25],
  [140, 82, 5], [190, 62, -15], [235, 70, 20], [275, 90, -10], [100, 92, 30],
]

const shapes = {
  bunTop: (
    <>
      <path d="M40 112C40 40 110 0 200 0s160 40 160 112c0 6-4 10-10 10H50c-6 0-10-4-10-10Z" fill={C.bun} />
      <path d="M60 104c-2-40 40-80 100-90-50 20-72 52-74 92Z" fill="#fff" opacity=".22" />
      {seeds.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="7" ry="3.6" fill={C.seed} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </>
  ),
  lettuce: <path d="M30 12q17-16 34 0t34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0V30H30Z" fill={C.lettuce} />,
  cheese: <path d="M44 0h312v14l-26 30-20-30h-60l-20 24-18-24h-72l-22 34-20-34H44Z" fill={C.cheese} />,
  cheeseSauce: (
    <path d="M46 0h308c4 0 6 6 2 9l-8 6c-4 3-6 8-6 13v14a7 7 0 0 1-14 0V24c0-4-4-6-8-6h-60c-4 0-6 3-6 7v26a8 8 0 0 1-16 0V24c0-4-3-6-7-6h-80c-4 0-7 3-7 7v8a7 7 0 0 1-14 0v-9c0-4-3-6-6-6H58c-4 0-8-2-10-5l-6-6c-3-3-1-7 4-7Z" fill={C.cheese} />
  ),
  patty: (
    <>
      <rect x="36" y="0" width="328" height="48" rx="24" fill={C.patty} />
      <path d="M80 14h40M150 30h50M230 16h60M300 32h30M100 34h20" stroke={C.pattyDark} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  fillet: (
    <>
      <rect x="34" y="0" width="332" height="40" rx="20" fill={C.fillet} />
      <path d="M90 8l-14 24M140 8l-14 24M190 8l-14 24M240 8l-14 24M290 8l-14 24M330 10l-10 18" stroke={C.filletDark} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  red: (
    <>
      <rect x="42" y="0" width="316" height="12" rx="6" fill={C.red} />
      <rect className="drip" x="118" y="4" width="11" height="24" rx="5.5" fill={C.red} />
      <rect className="drip" x="214" y="4" width="11" height="34" rx="5.5" fill={C.red} style={{ animationDelay: '.6s' }} />
      <rect className="drip" x="300" y="4" width="11" height="20" rx="5.5" fill={C.red} style={{ animationDelay: '1.2s' }} />
    </>
  ),
  bbq: <rect x="38" y="0" width="324" height="12" rx="6" fill={C.bbq} />,
  bunBottom: (
    <>
      <path d="M44 0h312c3 0 4 2 4 4v18c0 16-14 30-30 30H70c-16 0-30-14-30-30V4c0-2 1-4 4-4Z" fill={C.bun} />
      <rect x="40" y="0" width="320" height="10" rx="4" fill={C.bunDark} />
    </>
  ),
}

// [shape, y, explodeOffset] listed top -> bottom
const recipes = {
  classic: [
    ['bunTop', 30, -70],
    ['lettuce', 136, -42],
    ['cheese', 156, -18],
    ['patty', 166, 6],
    ['red', 210, 30],
    ['bunBottom', 220, 56],
  ],
  steak: [
    ['bunTop', 22, -84],
    ['red', 128, -56],
    ['cheeseSauce', 136, -30],
    ['fillet', 146, -4],
    ['fillet', 182, 22],
    ['bbq', 218, 46],
    ['bunBottom', 226, 72],
  ],
}

export default function BurgerArt({ recipe = 'classic', mode = 'static', exploded = false, className = '' }) {
  const layers = recipes[recipe]
  const painted = [...layers].reverse() // paint bottom first so upper layers overlap
  return (
    <svg
      viewBox="0 -70 400 440"
      className={`burger-art burger-art--${mode} ${exploded ? 'is-exploded' : ''} ${className}`}
      aria-hidden="true"
    >
      <ellipse className="burger-art__shadow" cx="200" cy="300" rx="150" ry="14" fill="#000" opacity=".18" />
      {painted.map(([name, y, ex], i) => (
        <g key={i} className="bl" style={{ '--d': i, '--ex': `${ex}px` }}>
          <g transform={`translate(0 ${y})`}>{shapes[name]}</g>
        </g>
      ))}
    </svg>
  )
}
