import { useState, type FormEvent } from 'react'

import { site } from '@/shared/constants/site'

export function ContactPage() {
  const [sent, setSent] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSent(true)
  }
  return (
    <section className="section contact-page">
      <div className="contact-grid container">
        <div className="contact-intro">
          <span className="eyebrow">WE'RE HERE TO HELP</span>
          <h1>
            Let's talk about <em>care.</em>
          </h1>
          <p>
            Whether you're starting a search or have a question, our team is
            here to help point you in the right direction.
          </p>
          <div className="contact-detail">
            <span>EMAIL</span>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <div className="contact-detail">
            <span>PHONE</span>
            <a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}>
              {site.phone}
            </a>
          </div>
          <small>Monday - Friday, 9 am - 5 pm</small>
        </div>
        <div className="contact-card">
          {sent ? (
            <div className="form-success">
              <span className="success-icon">✓</span>
              <h2>Thanks for reaching out.</h2>
              <p>
                This form is not connected yet. Email us at{' '}
                <a href={`mailto:${site.email}`}>{site.email}</a> instead.
              </p>
              <button
                className="text-button"
                onClick={() => setSent(false)}
                type="button"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form className="stacked-form" onSubmit={submit}>
              <h2>Send us a note</h2>
              <label htmlFor="contact-name">Your name</label>
              <input autoComplete="name" id="contact-name" required />
              <label htmlFor="contact-email">Email address</label>
              <input
                autoComplete="email"
                id="contact-email"
                required
                type="email"
              />
              <label htmlFor="contact-topic">What can we help with?</label>
              <select id="contact-topic">
                <option>Finding care</option>
                <option>Caregiver network</option>
                <option>Something else</option>
              </select>
              <label htmlFor="contact-message">Your message</label>
              <textarea id="contact-message" required rows={4} />
              <button className="button button-primary" type="submit">
                Send message <span aria-hidden="true">&rarr;</span>
              </button>
              <p className="privacy-note">
                Please don't include private medical or financial information.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
