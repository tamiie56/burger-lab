import SplitText from './SplitText.jsx'
import Img from './Img.jsx'
import { photos } from '../data/info.js'

const isVideo = (src) => /\.(mp4|webm)(\?|$)/i.test(src)

// Header for inner pages. The background can be a photo, a .gif or a looping video.
export default function PageHero({ title, eyebrow, bg, children, small = false }) {
  const src = bg || photos.heroes.default
  return (
    <header className={`page-hero ${small ? 'page-hero--small' : ''}`}>
      <div className="page-hero__bg" aria-hidden="true">
        {isVideo(src) ? (
          <video src={src} autoPlay muted loop playsInline />
        ) : (
          <Img src={src} alt="" loading="eager" />
        )}
      </div>
      <div className="container page-hero__inner">
        <div className="page-hero__text">
          {eyebrow && <span className="label">{eyebrow}</span>}
          <h1 className="page-hero__title"><SplitText text={title} step={28} /></h1>
          {children && <p className="page-hero__lead">{children}</p>}
        </div>
      </div>
    </header>
  )
}
