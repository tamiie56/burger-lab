import { useState } from 'react'
import BurgerArt from './BurgerArt.jsx'

function FallbackArt({ category }) {
  if (category === 'drinks') {
    return (
      <svg viewBox="0 0 120 120" className="fallback-art" aria-hidden="true">
        <path d="M74 10l-8 22" stroke="#15110E" strokeWidth="6" strokeLinecap="round" />
        <path d="M34 32h52l-7 76H41Z" fill="#fff" />
        <path d="M37 56h46l-4 52H41Z" fill="#E0301E" />
        <rect x="30" y="26" width="60" height="10" rx="5" fill="#15110E" />
      </svg>
    )
  }
  if (category === 'sides') {
    return (
      <svg viewBox="0 0 120 120" className="fallback-art" aria-hidden="true">
        {[34, 44, 54, 64, 74, 84].map((x, i) => (
          <rect key={x} x={x - 4} y={18 + (i % 3) * 8} width="9" height="50" rx="3" fill="#FFC21A" transform={`rotate(${(i - 2.5) * 5} ${x} 70)`} />
        ))}
        <path d="M26 56h68l-8 52H34Z" fill="#E0301E" />
        <path d="M44 70q16 14 32 0" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
      </svg>
    )
  }
  return <BurgerArt className="fallback-art" />
}

// Photo with an illustrated fallback when the image is missing or fails
export default function Img({ src, alt, category, className = '', ...rest }) {
  const [failed, setFailed] = useState(!src)
  if (failed) {
    return (
      <div className={`img-fallback img-fallback--${category || 'burgers'} ${className}`} role="img" aria-label={alt}>
        <FallbackArt category={category} />
      </div>
    )
  }
  return (
    <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} {...rest} />
  )
}
