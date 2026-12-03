import { Link } from '../router.jsx'
import PageHero from '../components/PageHero.jsx'

export default function NotFound() {
  return (
    <>
    <PageHero small eyebrow="Error 404" title="Page not found" />
    <section className="section">
      <div className="container narrow center-text">
        <h2 className="h2">This page got eaten.</h2>
        <p className="lead">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn--primary">Back to home</Link>
      </div>
    </section>
    </>
  )
}
