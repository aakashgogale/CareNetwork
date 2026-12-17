import { Link } from 'react-router-dom'

import { TryCaregiverDemo } from '@/features/marketplace/components/TryCaregiverDemo'

export function JoinCaregiversPage() {
  return (
    <section className="process-hero">
      <div className="process-hero-grid container">
        <div>
          <span className="eyebrow">FOR INDEPENDENT CAREGIVERS</span>
          <h1>
            Bring your care to a place that sees the <em>whole person.</em>
          </h1>
          <p>
            Meet families looking for thoughtful, reliable support. Share your
            experience and start meaningful conversations.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/contact">
              Connect with our team <span aria-hidden="true">&rarr;</span>
            </Link>
            <TryCaregiverDemo className="button button-outline" />
          </div>
        </div>
        <div className="process-photo">
          <img
            alt="Caregiver smiling at home"
            src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=85"
          />
        </div>
      </div>
    </section>
  )
}
