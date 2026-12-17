import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="not-found">
      <span className="eyebrow">PAGE NOT FOUND</span>
      <h1>
        Looks like this path took a little <em>turn.</em>
      </h1>
      <p>Let's get you back to finding the support you need.</p>
      <Link className="button button-primary" to="/">
        Return home <span aria-hidden="true">&rarr;</span>
      </Link>
    </section>
  )
}
