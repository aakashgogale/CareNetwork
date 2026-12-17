import { Link } from 'react-router-dom'

import { SectionHeading } from '@/shared/components/SectionHeading'

export function HowItWorksPage() {
  const steps = [
    [
      '01',
      'Share what would help',
      'Choose the type of care you are looking for, where you need it, and what timing feels right.',
    ],
    [
      '02',
      'Meet people who care',
      'Browse profiles, learn about experience, and reach out with the questions that matter to you.',
    ],
    [
      '03',
      'Find your way forward',
      'Talk through schedules and expectations together, then decide if you have found the right fit.',
    ],
  ]
  return (
    <>
      <section className="process-hero">
        <div className="process-hero-grid container">
          <div>
            <span className="eyebrow">A CLEARER PATH TO CARE</span>
            <h1>
              Good care starts with a simple <em>conversation.</em>
            </h1>
            <p>
              Getting help shouldn't feel like another full-time job.
              CareNetwork makes it easier to explore what is possible.
            </p>
            <Link className="button button-primary" to="/find-care">
              Start your search <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
          <div className="process-photo">
            <img
              alt="Caregiver offering a helping hand"
              src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=85"
            />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="THREE THOUGHTFUL STEPS"
            title="From looking to feeling at ease."
          />
          <div className="steps-grid detailed-steps">
            {steps.map(([n, title, copy]) => (
              <article className="step-card" key={n}>
                <span className="step-number">{n}</span>
                <div className="step-line" />
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section warm-panel">
        <div className="compact-cta container">
          <span className="eyebrow">YOU'RE IN THE DRIVER'S SEAT</span>
          <h2>Take it one step at a time.</h2>
          <p>
            Explore profiles at your pace. You decide who you contact and when
            care begins.
          </p>
          <Link className="button button-primary" to="/find-care">
            Find care <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>
    </>
  )
}
