import { Link } from '../router.jsx'
import PageHero from '../components/PageHero.jsx'

export default function NotFound() {
  return (
    <>
    <PageHero small eyebrow="Error 404 · Experiment failed" title="Page not found" />
    <section className="section">
      <div className="container narrow center-text">
        <h2 className="h2">This specimen escaped.</h2>
        <p className="lead">The page you're looking for doesn't exist. Our scientists are looking into it.</p>
        <Link to="/" className="btn btn--char">Back to home</Link>
      </div>
    </section>
    </>
  )
}
