import { useState, type FormEvent } from 'react'

export function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <form className="newsletter-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="newsletter-email">
        Email address
      </label>
      <input
        autoComplete="email"
        id="newsletter-email"
        name="email"
        placeholder="Your email address"
        required
        type="email"
      />
      <button
        aria-label="Subscribe to care updates"
        className="button button-primary"
        type="submit"
      >
        {submitted ? 'You’re on the list ✓' : 'Subscribe'}
      </button>
      <p aria-live="polite" className="form-note">
        {submitted
          ? 'Thanks for your interest. Email updates are not connected yet.'
          : 'Helpful care guidance, delivered thoughtfully. Unsubscribe any time.'}
      </p>
    </form>
  )
}
