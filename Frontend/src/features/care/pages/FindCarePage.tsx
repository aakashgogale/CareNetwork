import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { careServices } from '@/shared/constants/services'

export function CareSearchPage() {
  const [searchParams] = useSearchParams()
  const [service, setService] = useState(searchParams.get('service') ?? '')
  const [zip, setZip] = useState('')
  const [when, setWhen] = useState('Soon')
  const [submitted, setSubmitted] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <section className="finder-page">
      <div className="finder-layout container">
        <div className="finder-intro">
          <span className="eyebrow">
            <span className="eyebrow-dot" /> LET’S TAKE THE FIRST STEP
          </span>
          <h1>
            What kind of care would make things <em>easier?</em>
          </h1>
          <p>
            A few details help you explore the options and find a place to
            start.
          </p>
          <div className="finder-assurance">
            <span>♡</span>
            <p>
              <strong>Your search starts with you.</strong>
              <br />
              You’re in control of who you contact and when.
            </p>
          </div>
        </div>
        <div className="finder-card">
          <span className="finder-step-label">
            YOUR CARE SEARCH <span>01 — 01</span>
          </span>
          {!submitted ? (
            <form onSubmit={submit}>
              <label htmlFor="care-type">
                What kind of support are you looking for?
              </label>
              <select
                id="care-type"
                onChange={(event) => setService(event.target.value)}
                required
                value={service}
              >
                <option value="">Choose a care type</option>
                {careServices.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.title}
                  </option>
                ))}
              </select>
              <label htmlFor="care-location">Where do you need care?</label>
              <div className="input-with-icon">
                <span aria-hidden="true">⌖</span>
                <input
                  autoComplete="postal-code"
                  id="care-location"
                  inputMode="numeric"
                  maxLength={10}
                  onChange={(event) => setZip(event.target.value)}
                  placeholder="ZIP code"
                  required
                  value={zip}
                />
              </div>
              <label htmlFor="care-timing">
                When are you looking to get started?
              </label>
              <select
                id="care-timing"
                onChange={(event) => setWhen(event.target.value)}
                value={when}
              >
                <option>Soon</option>
                <option>Within a month</option>
                <option>Just exploring</option>
              </select>
              <button
                className="button button-primary button-wide"
                type="submit"
              >
                Explore care options <span aria-hidden="true">↗</span>
              </button>
              <p className="privacy-note">
                No pressure. No commitment. Just a helpful place to begin.
              </p>
            </form>
          ) : (
            <div aria-live="polite" className="finder-success">
              <span className="success-icon">✓</span>
              <span className="eyebrow">A GOOD PLACE TO BEGIN</span>
              <h2>Your care search is ready.</h2>
              <p>
                Explore{' '}
                <strong>
                  {careServices
                    .find((item) => item.slug === service)
                    ?.title.toLowerCase()}
                </strong>{' '}
                options near <strong>{zip}</strong>. You can reach out when
                someone feels like the right fit.
              </p>
              <div className="result-actions">
                <Link
                  className="button button-primary button-wide"
                  to={`/care-services/${service}`}
                >
                  Explore this care <span aria-hidden="true">→</span>
                </Link>
                <button
                  className="text-button"
                  onClick={() => setSubmitted(false)}
                  type="button"
                >
                  Edit search
                </button>
              </div>
              <p className="privacy-note">
                Looking to get started: {when.toLowerCase()}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
