import { Link } from 'react-router-dom'

import { SectionHeading } from '@/shared/components/SectionHeading'

export function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="about-hero-grid container">
          <div>
            <span className="eyebrow">A NETWORK ROOTED IN CARE</span>
            <h1>
              Care is personal.
              <br />
              <em>Finding it can be, too.</em>
            </h1>
            <p>
              We believe a little support can change the feel of an entire day.
              CareNetwork helps families and independent caregivers find one
              another and build connections around what matters most.
            </p>
            <Link className="button button-primary" to="/care-services">
              Explore care <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
          <img
            alt="Family members enjoying a shared moment at home"
            src="https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=85"
          />
        </div>
      </section>
      <section className="section values-section">
        <div className="container">
          <SectionHeading
            eyebrow="WHAT GUIDES US"
            title="The little things make a big difference."
          />
          <div className="benefit-grid">
            <article className="benefit-card">
              <span className="benefit-icon">♡</span>
              <h3>People before process</h3>
              <p>
                Care begins by listening to the person receiving it and the
                family around them.
              </p>
            </article>
            <article className="benefit-card">
              <span className="benefit-icon">✳</span>
              <h3>Connection matters</h3>
              <p>
                Experience is important, and trust grows through thoughtful
                conversation.
              </p>
            </article>
            <article className="benefit-card">
              <span className="benefit-icon">⌂</span>
              <h3>Care that fits life</h3>
              <p>
                Support should work with real schedules, routines, and
                individual preferences.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className="quote-band">
        <div className="quote-mark">“</div>
        <blockquote>
          When we make it easier to ask for help, we make room for{' '}
          <em>more life.</em>
        </blockquote>
        <span>THE CARENETWORK PROMISE</span>
      </section>
    </>
  )
}
