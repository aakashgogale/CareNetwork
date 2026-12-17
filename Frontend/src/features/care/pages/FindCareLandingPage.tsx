import { Link } from 'react-router-dom'

export function FindCareLandingPage() {
  return (
    <section className="care-landing-hero">
      <div className="care-landing-photo">
        <img
          alt="A smiling father carrying his two young children outdoors"
          fetchPriority="high"
          src="https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=1500&q=90"
        />
      </div>
      <div className="care-landing-copy">
        <h1>Finding the right care should feel simple.</h1>
        <div aria-hidden="true" className="care-landing-rule" />
        <p>
          Connect with caregivers for childcare, senior care, housekeeping, pet
          care, and more. Find the right support for your family, all in one
          place.
        </p>
        <Link className="care-landing-button" to="/find-care/search">
          Find Your Caregiver <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </section>
  )
}
