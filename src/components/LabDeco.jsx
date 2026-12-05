// Rotating circular badge for the hero
export function SpinBadge({ text }) {
  return (
    <div className="badge" aria-hidden="true">
      <svg className="badge__ring" viewBox="0 0 200 200">
        <defs>
          <path id="badge-circle" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
        </defs>
        <text>
          <textPath href="#badge-circle" textLength="486" lengthAdjust="spacing">{text}</textPath>
        </text>
      </svg>
      <svg className="badge__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v15M6 13l6 6 6-6" />
      </svg>
    </div>
  )
}
