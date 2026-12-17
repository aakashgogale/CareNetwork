import { Link } from 'react-router-dom'

import type { CareService } from '@/shared/constants/services'

export function ServiceCard({
  service,
  index = 0,
}: {
  service: CareService
  index?: number
}) {
  return (
    <article className="service-card">
      <Link
        aria-label={`Explore ${service.title}`}
        className="service-image"
        to={`/care-services/${service.slug}`}
      >
        <img alt={service.imageAlt} loading="lazy" src={service.image} />
        <span className="image-arrow" aria-hidden="true">
          ↗
        </span>
      </Link>
      <div className="service-card-copy">
        <span className="card-number">0{index + 1}</span>
        <h3>
          <Link to={`/care-services/${service.slug}`}>{service.title}</Link>
        </h3>
        <p>{service.description}</p>
        <Link className="text-link" to={`/care-services/${service.slug}`}>
          Explore care <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}
