import { Link, useParams } from 'react-router-dom'

import { FeaturedCaregivers } from '@/features/marketplace/components/FeaturedCaregivers'
import { isServiceSlug } from '@/features/marketplace/lib/catalog'
import { FAQList } from '@/shared/components/FAQList'
import { SectionHeading } from '@/shared/components/SectionHeading'
import { ServiceCard } from '@/shared/components/ServiceCard'
import { careServices } from '@/shared/constants/services'

const serviceFaqs = [
  {
    question: 'How do I choose the right type of care?',
    answer:
      'Start with the parts of daily life where an extra pair of hands would help. You can talk through your needs with caregivers and adjust your plan as those needs change.',
  },
  {
    question: 'Can I find part-time or occasional care?',
    answer:
      'Many families look for flexible support, from a few hours at a time to a regular weekly schedule. Share your preferences when you reach out.',
  },
  {
    question: 'How do I get started?',
    answer:
      'Begin with a quick care search. You can explore care options in your area and decide who you would like to contact.',
  },
]

export function CareServicesPage() {
  const { slug } = useParams()
  const selectedService = careServices.find((service) => service.slug === slug)

  if (slug && selectedService) {
    return (
      <>
        <section className="service-detail-hero">
          <div className="detail-hero-grid container">
            <div>
              <Link className="back-link" to="/care-services">
                ← All care options
              </Link>
              <span className="eyebrow">{selectedService.eyebrow}</span>
              <h1>
                {selectedService.title}, with a little more <em>heart.</em>
              </h1>
              <p>{selectedService.description}</p>
              <Link
                className="button button-primary"
                to={`/find-care/search?service=${selectedService.slug}`}
              >
                Explore care near you <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <img alt={selectedService.imageAlt} src={selectedService.image} />
          </div>
        </section>
        <section className="section detail-benefits">
          <div className="container">
            <SectionHeading
              eyebrow="SUPPORT THAT FITS REAL LIFE"
              title="Good care starts with being understood."
            />
            <div className="benefit-grid">
              {selectedService.bullets.map((bullet, i) => (
                <article className="benefit-card" key={bullet}>
                  <span className="benefit-icon">{['✳', '♡', '↗'][i % 3]}</span>
                  <h3>{bullet}</h3>
                  <p>
                    Connect with someone who listens, communicates, and helps
                    make the day feel a little easier.
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
        {isServiceSlug(selectedService.slug) && (
          <FeaturedCaregivers service={selectedService.slug} />
        )}
        <section className="section faq-section">
          <div className="faq-grid container">
            <div className="faq-intro">
              <span className="eyebrow">YOUR QUESTIONS</span>
              <h2>
                Getting started with {selectedService.shortTitle.toLowerCase()}.
              </h2>
              <p>
                Taking the first step can bring up questions. We’re happy to
                help you think it through.
              </p>
            </div>
            <FAQList items={serviceFaqs} />
          </div>
        </section>
        <RelatedCare currentSlug={selectedService.slug} />
      </>
    )
  }

  return (
    <section className="section listing-page">
      <div className="container">
        <div className="page-intro">
          <span className="eyebrow">EXPLORE YOUR OPTIONS</span>
          <h1>
            Care for all of life’s <em>chapters.</em>
          </h1>
          <p>
            Whatever support looks like for your family, a good connection can
            make all the difference.
          </p>
        </div>
        <div className="service-grid">
          {careServices.map((service, index) => (
            <ServiceCard index={index} key={service.slug} service={service} />
          ))}
        </div>
      </div>
    </section>
  )
}

function RelatedCare({ currentSlug }: { currentSlug: string }) {
  const related = careServices
    .filter((service) => service.slug !== currentSlug)
    .slice(0, 3)
  return (
    <section className="section related-section">
      <div className="container">
        <SectionHeading
          eyebrow="MORE WAYS WE CAN HELP"
          title="Care for your whole crew."
        />
        <div className="service-grid">
          {related.map((service, index) => (
            <ServiceCard index={index} key={service.slug} service={service} />
          ))}
        </div>
      </div>
    </section>
  )
}
