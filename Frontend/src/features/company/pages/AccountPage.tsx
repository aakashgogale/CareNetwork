import { useState, type FormEvent } from 'react'

export function AccountPage() {
  const [role, setRole] = useState<'family' | 'caregiver'>('family')
  const [submitted, setSubmitted] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }
  return (
    <section className="section account-page">
      <div className="account-card">
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Your care connections, all in one place.</h1>
        <div className="account-tabs">
          <button
            aria-pressed={role === 'family'}
            onClick={() => setRole('family')}
            type="button"
          >
            I'm looking for care
          </button>
          <button
            aria-pressed={role === 'caregiver'}
            onClick={() => setRole('caregiver')}
            type="button"
          >
            I'm a caregiver
          </button>
        </div>
        {submitted ? (
          <div className="form-success">
            <span className="success-icon">✓</span>
            <h2>Account access is coming soon.</h2>
            <p>
              Sign-in is not connected yet. Your email has not been sent to an
              account service.
            </p>
          </div>
        ) : (
          <form className="stacked-form" onSubmit={submit}>
            <label htmlFor="login-email">Email address</label>
            <input
              autoComplete="email"
              id="login-email"
              required
              type="email"
            />
            <button className="button button-primary button-wide" type="submit">
              Send a sign-in link <span aria-hidden="true">&rarr;</span>
            </button>
            <p className="privacy-note">
              {role === 'family'
                ? 'For families exploring care with CareNetwork.'
                : 'For caregivers connecting with families.'}
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
