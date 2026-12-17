/**
 * Domain model for the CareNetwork marketplace.
 *
 * These types are the contract between the UI and whichever backend serves it
 * (today the simulated one in `mockApi.ts`). Keep them transport-agnostic:
 * dates are ISO strings, money is whole US dollars per hour.
 */

export type ServiceSlug =
  | 'child-care'
  | 'senior-care'
  | 'adult-care'
  | 'housekeeping'
  | 'pet-care'
  | 'tutoring'

export type StateCode = 'CT' | 'MA' | 'NY'

/** 0 = Sunday … 6 = Saturday, matching `Date#getDay()`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Inclusive start hour, exclusive end hour, 24h clock (e.g. [8, 13] = 8am–1pm). */
export type HourRange = readonly [start: number, end: number]

export type WeeklyAvailability = Record<Weekday, HourRange[]>

export type ServiceOffering = {
  service: ServiceSlug
  /** Hourly rate in USD, kept inside the service's rate guide. */
  rate: number
  skills: string[]
}

export type VerificationKind = 'background' | 'identity' | 'cpr' | 'references'

export type Verification = {
  kind: VerificationKind
  label: string
  /** ISO date the check was completed. */
  verifiedAt: string
}

export type Location = { city: string; state: StateCode; zip: string }

export type Provider = Location & {
  id: string
  name: string
  photo: string
  headline: string
  bio: string
  services: ServiceOffering[]
  yearsExperience: number
  languages: string[]
  verifications: Verification[]
  availability: WeeklyAvailability
  /** Typical time to answer a booking request. */
  responseHours: number
  repeatFamilies: number
  joinedAt: string
  rating: number
  reviewCount: number
}

export type CarePlan = 'basic' | 'premium'

export type Customer = Location & {
  id: string
  name: string
  email: string
  photo?: string
  about: string
  careNeeds: ServiceSlug[]
  plan: CarePlan
  joinedAt: string
}

export type Review = {
  id: string
  providerId: string
  authorName: string
  authorCity: string
  /** Set when the review came from a booking made on CareNetwork. */
  bookingId?: string
  customerId?: string
  service: ServiceSlug
  rating: number
  text: string
  createdAt: string
}

/**
 * Booking lifecycle:
 *
 *   requested ─accept→ accepted ─confirm→ confirmed ─complete→ completed
 *       │                  │                  │
 *       └─decline/cancel───┴──────cancel──────┘→ declined | cancelled
 */
export type BookingStatus =
  | 'requested'
  | 'accepted'
  | 'confirmed'
  | 'completed'
  | 'declined'
  | 'cancelled'

export type BookingAction =
  'accept' | 'decline' | 'confirm' | 'cancel' | 'complete'

export type Role = 'customer' | 'provider'

export type BookingEvent = {
  status: BookingStatus
  at: string
  by: Role | 'system'
  note?: string
  /** Produced by a demo control rather than the real party. Never set by a real backend. */
  simulated?: boolean
}

export type Booking = {
  id: string
  /** Short human reference shown to both parties, e.g. "CN-4821". */
  reference: string
  customerId: string
  providerId: string
  service: ServiceSlug
  /** Local calendar date, YYYY-MM-DD. */
  date: string
  startHour: number
  hours: number
  rate: number
  total: number
  notes: string
  status: BookingStatus
  events: BookingEvent[]
  reviewId?: string
  createdAt: string
  updatedAt: string
}

/** A booking with both parties resolved, as the booking screens need it. */
export type BookingDetails = Booking & {
  provider: ProviderSummary
  customer: Pick<Customer, 'id' | 'name' | 'photo' | 'city' | 'state'>
  review?: Review
}

export type ProviderSummary = Pick<
  Provider,
  | 'id'
  | 'name'
  | 'photo'
  | 'headline'
  | 'city'
  | 'state'
  | 'rating'
  | 'reviewCount'
  | 'yearsExperience'
  | 'responseHours'
  | 'services'
  | 'availability'
> & {
  backgroundChecked: boolean
  /** Lowest hourly rate across the provider's services (or the filtered one). */
  fromRate: number
}

// ─── Search ──────────────────────────────────────────────────────────────

export type TimeOfDay = 'morning' | 'afternoon' | 'evening'

export type SearchSort =
  'recommended' | 'rating' | 'price-low' | 'price-high' | 'reviews'

export type SearchParams = {
  q?: string
  service?: ServiceSlug
  /** City name ("Hartford") or state code ("CT"). */
  location?: string
  maxRate?: number
  minRating?: number
  day?: Weekday
  time?: TimeOfDay
  verified?: boolean
  sort?: SearchSort
  limit?: number
}

export type SearchResult = {
  providers: ProviderSummary[]
  total: number
  /** Matches across every service (the "All care" tab), before the service filter. */
  totalAllServices: number
  /** Matches per service for the current query, ignoring the service filter. */
  serviceCounts: Record<ServiceSlug, number>
}

export type Suggestion =
  | {
      kind: 'service'
      id: string
      service: ServiceSlug
      label: string
      hint: string
    }
  | {
      kind: 'provider'
      id: string
      providerId: string
      label: string
      hint: string
      photo: string
    }
  | {
      kind: 'location'
      id: string
      location: string
      label: string
      hint: string
    }
  | { kind: 'query'; id: string; query: string; label: string; hint: string }

// ─── Availability ────────────────────────────────────────────────────────

export type DaySlots = {
  date: string
  weekday: Weekday
  /** Start hours at which a booking of the requested length fits. */
  startHours: number[]
}

// ─── Session & personas ──────────────────────────────────────────────────

export type Session = {
  userId: string
  role: Role
  name: string
  photo?: string
}

export type Persona = Session & { description: string; city: string }

// ─── Inputs ──────────────────────────────────────────────────────────────

export type CreateBookingInput = {
  providerId: string
  service: ServiceSlug
  date: string
  startHour: number
  hours: number
  notes: string
}

export type SignUpInput = {
  name: string
  email: string
  city: string
  careNeeds: ServiceSlug[]
}

export type CustomerProfilePatch = Partial<
  Pick<Customer, 'name' | 'email' | 'city' | 'about' | 'careNeeds'>
>

export type ProviderProfilePatch = Partial<
  Pick<Provider, 'headline' | 'bio' | 'availability'>
> & { rates?: Partial<Record<ServiceSlug, number>> }

export type ReviewInput = { rating: number; text: string }
