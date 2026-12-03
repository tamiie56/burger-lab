// Red title band used at the top of inner pages
export default function PageHero({ eyebrow, title, children, small = false }) {
  return (
    <header className={`page-hero ${small ? 'page-hero--small' : ''}`}>
      <div className="container">
        {eyebrow && <span className="eyebrow eyebrow--yellow page-hero__eyebrow">{eyebrow}</span>}
        <h1 className="page-hero__title">
          <span>{title}</span>
        </h1>
        {children && <p className="page-hero__lead">{children}</p>}
      </div>
      <svg className="page-hero__drip" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h1440v10c-40 0-50 26-70 26s-26-26-60-26H980c-30 0-34 18-52 18s-24-18-56-18H520c-28 0-32 28-54 28s-26-28-58-28H170c-26 0-30 16-46 16S98 10 70 10H0Z" />
      </svg>
    </header>
  )
}
