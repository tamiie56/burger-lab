import { useState } from 'react'

// Photo with a simple branded placeholder when the image is missing or fails to load
export default function Img({ src, alt, className = '', ...rest }) {
  const [failed, setFailed] = useState(!src)
  if (failed) {
    return (
      <div className={`img-fallback ${className}`} role="img" aria-label={alt}>
        <span>Burger<b>Lab</b></span>
      </div>
    )
  }
  return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" onError={() => setFailed(true)} {...rest} />
}
