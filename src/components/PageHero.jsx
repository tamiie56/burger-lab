import SplitText from './SplitText.jsx'

// Photo header used at the top of inner pages
export default function PageHero({ eyebrow, title, image, children, small = false }) {
  return (
    <header className={`page-hero ${small ? 'page-hero--small' : ''}`}>
      {image && (
        <div className="page-hero__bg" aria-hidden="true">
          <img src={image} alt="" />
        </div>
      )}
      <div className="container page-hero__inner">
        {eyebrow && <span className="eyebrow page-hero__eyebrow">{eyebrow}</span>}
        <h1 className="page-hero__title"><SplitText text={title} step={30} /></h1>
        {children && <p className="page-hero__lead">{children}</p>}
      </div>
    </header>
  )
}
