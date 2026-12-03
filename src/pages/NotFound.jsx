import { Link } from '../router.jsx'

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow center-text">
        <span className="eyebrow">404</span>
        <h1 className="h2">This page got eaten.</h1>
        <p className="lead">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn--primary">Back to home</Link>
      </div>
    </section>
  )
}
