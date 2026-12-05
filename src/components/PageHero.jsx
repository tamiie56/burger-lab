import SplitText from './SplitText.jsx'
import Img from './Img.jsx'

// Mustard header for inner pages. Optional round photo on the right.
export default function PageHero({ title, eyebrow, image, children, small = false }) {
  return (
    <header className={`page-hero ${small ? 'page-hero--small' : ''} ${image ? 'has-image' : ''}`}>
      <div className="container page-hero__inner">
        <div className="page-hero__text">
          {eyebrow && <span className="label">{eyebrow}</span>}
          <h1 className="page-hero__title"><SplitText text={title} step={28} /></h1>
          {children && <p className="page-hero__lead">{children}</p>}
        </div>
        {image && (
          <div className="page-hero__disc" aria-hidden="true">
            <Img src={image} alt="" loading="eager" />
          </div>
        )}
      </div>
    </header>
  )
}
