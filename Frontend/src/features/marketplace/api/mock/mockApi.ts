/**
 * SIMULATED BACKEND.
 *
 * Implements `CareNetworkApi` entirely in the browser: data comes from the
 * seeded localStorage store, every call waits a realistic network delay, and
 * the same validation and authorization a server would apply is enforced here
 * so the UI is built against real failure modes (conflicts, 403s, 404s…).
 *
 * No request leaves the browser, no payment is taken, and no message is sent.
 */
import {
  ApiError,
  type CareNetworkApi,
  type DemoControls,
} from '@/features/marketplace/api/contract'
import {
  readDb,
  readSession,
  resetDb,
  writeDb,
  writeSession,
  onExternalChange,
} from '@/features/marketplace/api/mock/mockStore'
import type {
  Booking,
  BookingAction,
  BookingDetails,
  Customer,
  Persona,
  Provider,
  Role,
  Session,
  WeeklyAvailability,
} from '@/features/marketplace/api/types'
import { ratingOf, type Database } from '@/features/marketplace/data/seed'
import {
  bookingLengths,
  bookingWindowDays,
  buildDaySlots,
  startHoursFor,
} from '@/features/marketplace/lib/availability'
import {
  canPerform,
  otherRole,
  transitions,
} from '@/features/marketplace/lib/bookingRules'
import {
  findCity,
  isServiceSlug,
  rateBands,
} from '@/features/marketplace/lib/catalog'
import {
  addDays,
  startOfToday,
  toDateKey,
} from '@/features/marketplace/lib/dates'
import { isActiveStatus } from '@/features/marketplace/lib/format'
import {
  buildSuggestions,
  defaultResultLimit,
  searchProviders,
  toSummary,
} from '@/features/marketplace/lib/search'

// ─── Simulated network ───────────────────────────────────────────────────

const latency = {
  instant: [40, 90],
  read: [220, 420],
  write: [450, 800],
} as const

function network(kind: keyof typeof latency) {
  const [min, max] = latency[kind]
  return new Promise<void>((resolve) =>
    setTimeout(resolve, min + Math.random() * (max - min)),
  )
}

// ─── Helpers ─────────────────────────────────────────────────────────────

const now = () => new Date().toISOString()

function findProvider(db: Readonly<Database>, id: string): Provider {
  const provider = db.providers.find((p) => p.id === id)
  if (!provider)
    throw new ApiError('NOT_FOUND', 'We couldn’t find that caregiver.')
  return provider
}

function sessionFor(db: Readonly<Database>): Session | null {
  const stored = readSession()
  if (!stored) return null
  const user =
    stored.role === 'provider'
      ? db.providers.find((p) => p.id === stored.userId)
      : db.customers.find((c) => c.id === stored.userId)
  return user
    ? { userId: user.id, role: stored.role, name: user.name, photo: user.photo }
    : null
}

function requireSession(db: Readonly<Database>, role?: Role): Session {
  const session = sessionFor(db)
  if (!session)
    throw new ApiError('UNAUTHENTICATED', 'Please sign in to continue.')
  if (role && session.role !== role)
    throw new ApiError(
      'FORBIDDEN',
      role === 'customer'
        ? 'Only family accounts can do this.'
        : 'Only caregiver accounts can do this.',
    )
  return session
}

function roleIn(booking: Booking, session: Session): Role {
  const mine =
    (session.role === 'customer' && booking.customerId === session.userId) ||
    (session.role === 'provider' && booking.providerId === session.userId)
  if (!mine)
    throw new ApiError('FORBIDDEN', 'This booking belongs to another account.')
  return session.role
}

function findBooking(db: Readonly<Database>, id: string): Booking {
  const booking = db.bookings.find((b) => b.id === id)
  if (!booking)
    throw new ApiError('NOT_FOUND', 'We couldn’t find that booking.')
  return booking
}

function details(db: Readonly<Database>, booking: Booking): BookingDetails {
  const provider = findProvider(db, booking.providerId)
  const customer = db.customers.find((c) => c.id === booking.customerId)
  return {
    ...booking,
    provider: toSummary(provider, booking.service),
    customer: customer
      ? {
          id: customer.id,
          name: customer.name,
          photo: customer.photo,
          city: customer.city,
          state: customer.state,
        }
      : {
          id: booking.customerId,
          name: 'Former member',
          city: '',
          state: 'CT',
        },
    review: booking.reviewId
      ? db.reviews.find((r) => r.id === booking.reviewId)
      : undefined,
  }
}

function applyTransition(
  booking: Booking,
  action: BookingAction,
  by: Role,
  note?: string,
  simulated = false,
) {
  if (!canPerform(action, booking.status, by)) {
    throw new ApiError(
      'CONFLICT',
      `This booking is ${booking.status} and can no longer be ${transitions[action].to}. It may have just changed. Refresh to see the latest.`,
    )
  }
  const at = now()
  booking.status = transitions[action].to
  booking.updatedAt = at
  booking.events.push({
    status: booking.status,
    at,
    by,
    ...(note?.trim() ? { note: note.trim().slice(0, 500) } : {}),
    ...(simulated ? { simulated } : {}),
  })
}

function validateAvailability(availability: WeeklyAvailability) {
  for (let day = 0; day < 7; day++) {
    const ranges = availability[day as keyof WeeklyAvailability]
    if (!Array.isArray(ranges))
      throw new ApiError('VALIDATION', 'Availability is incomplete.')
    for (const [start, end] of ranges)
      if (!(start >= 0 && end <= 24 && start < end))
        throw new ApiError('VALIDATION', 'Availability hours are invalid.')
  }
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// ─── API ─────────────────────────────────────────────────────────────────

export const mockApi: CareNetworkApi = {
  async search(params) {
    await network('read')
    return readDb((db) =>
      searchProviders(db.providers, { limit: defaultResultLimit, ...params }),
    )
  },

  async suggest(query) {
    await network('instant')
    return readDb((db) => buildSuggestions(db.providers, query))
  },

  async featuredProviders(service, limit = 4) {
    await network('read')
    return readDb(
      (db) =>
        searchProviders(db.providers, { service, limit, sort: 'recommended' })
          .providers,
    )
  },

  async getProvider(id) {
    await network('read')
    return readDb((db) => findProvider(db, id))
  },

  async getReviews(providerId) {
    await network('read')
    return readDb((db) => {
      findProvider(db, providerId)
      return db.reviews
        .filter((review) => review.providerId === providerId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    })
  },

  async getAvailability(providerId, hours, days = bookingWindowDays) {
    await network('read')
    return readDb((db) => {
      const provider = findProvider(db, providerId)
      const bookings = db.bookings.filter((b) => b.providerId === providerId)
      return buildDaySlots(provider.availability, bookings, hours, days)
    })
  },

  async getSession() {
    await network('instant')
    return readDb(sessionFor)
  },

  async signOut() {
    await network('instant')
    writeSession(null)
  },

  async signUp(input) {
    await network('write')
    const name = input.name.trim()
    const email = input.email.trim().toLowerCase()
    const city = findCity(input.city)
    if (name.length < 2)
      throw new ApiError('VALIDATION', 'Please enter your name.')
    if (!emailPattern.test(email))
      throw new ApiError('VALIDATION', 'Please enter a valid email address.')
    if (!city)
      throw new ApiError(
        'VALIDATION',
        'CareNetwork is piloting in CT, MA and NY. Pick a pilot city.',
      )

    const customer = writeDb((db) => {
      if (db.customers.some((c) => c.email.toLowerCase() === email))
        throw new ApiError(
          'CONFLICT',
          'An account with that email already exists in this demo.',
        )
      const created: Customer = {
        id: `cu-${++db.sequence}`,
        name,
        email,
        ...city,
        about: '',
        careNeeds: input.careNeeds.filter(isServiceSlug),
        plan: 'basic',
        joinedAt: toDateKey(new Date()),
      }
      db.customers.push(created)
      return created
    })
    writeSession({ userId: customer.id, role: 'customer' })
    return { userId: customer.id, role: 'customer', name: customer.name }
  },

  async getMyCustomerProfile() {
    await network('read')
    return readDb((db) => {
      const session = requireSession(db, 'customer')
      return db.customers.find((c) => c.id === session.userId)!
    })
  },

  async updateCustomerProfile(patch) {
    await network('write')
    return writeDb((db) => {
      const session = requireSession(db, 'customer')
      const customer = db.customers.find((c) => c.id === session.userId)!
      if (patch.name !== undefined && patch.name.trim().length < 2)
        throw new ApiError('VALIDATION', 'Please enter your name.')
      if (patch.email !== undefined && !emailPattern.test(patch.email.trim()))
        throw new ApiError('VALIDATION', 'Please enter a valid email address.')
      let location = {}
      if (patch.city !== undefined) {
        const city = findCity(patch.city)
        if (!city)
          throw new ApiError('VALIDATION', 'Pick one of the pilot cities.')
        location = city
      }
      Object.assign(customer, {
        ...(patch.name !== undefined && { name: patch.name.trim() }),
        ...(patch.email !== undefined && { email: patch.email.trim() }),
        ...(patch.about !== undefined && {
          about: patch.about.trim().slice(0, 600),
        }),
        ...(patch.careNeeds !== undefined && {
          careNeeds: patch.careNeeds.filter(isServiceSlug),
        }),
        ...location,
      })
      return customer
    })
  },

  async updateProviderProfile(patch) {
    await network('write')
    return writeDb((db) => {
      const session = requireSession(db, 'provider')
      const index = db.providers.findIndex((p) => p.id === session.userId)
      const provider = { ...db.providers[index]! }
      if (patch.headline !== undefined) {
        if (patch.headline.trim().length < 3)
          throw new ApiError('VALIDATION', 'Add a short headline.')
        provider.headline = patch.headline.trim().slice(0, 80)
      }
      if (patch.bio !== undefined) {
        if (patch.bio.trim().length < 40)
          throw new ApiError(
            'VALIDATION',
            'Your bio should be at least 40 characters.',
          )
        provider.bio = patch.bio.trim().slice(0, 1200)
      }
      if (patch.availability) {
        validateAvailability(patch.availability)
        provider.availability = patch.availability
      }
      if (patch.rates) {
        provider.services = provider.services.map((offering) => {
          const rate = patch.rates?.[offering.service]
          if (rate === undefined) return offering
          const [min, max] = rateBands[offering.service]
          if (!Number.isInteger(rate) || rate < min || rate > max)
            throw new ApiError(
              'VALIDATION',
              `Rates for this service must be between $${min} and $${max}/hr.`,
            )
          return { ...offering, rate }
        })
      }
      // A new object keeps derived caches (e.g. the search index) honest.
      db.providers[index] = provider
      return provider
    })
  },

  async listMyBookings() {
    await network('read')
    return readDb((db) => {
      const session = requireSession(db)
      const key = session.role === 'customer' ? 'customerId' : 'providerId'
      return db.bookings
        .filter((booking) => booking[key] === session.userId)
        .sort(
          (a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour,
        )
        .map((booking) => details(db, booking))
    })
  },

  async getBooking(id) {
    await network('read')
    return readDb((db) => {
      const booking = findBooking(db, id)
      roleIn(booking, requireSession(db))
      return details(db, booking)
    })
  },

  async createBooking(input) {
    await network('write')
    return writeDb((db) => {
      const session = requireSession(db, 'customer')
      const provider = findProvider(db, input.providerId)
      const offering = provider.services.find(
        (o) => o.service === input.service,
      )
      if (!offering)
        throw new ApiError(
          'VALIDATION',
          `${provider.name} doesn’t offer that service.`,
        )
      if (!(bookingLengths as readonly number[]).includes(input.hours))
        throw new ApiError('VALIDATION', 'Choose a visit length.')

      const today = startOfToday()
      const last = toDateKey(addDays(today, bookingWindowDays - 1))
      if (input.date < toDateKey(today) || input.date > last)
        throw new ApiError(
          'VALIDATION',
          'Pick a date within the next two weeks.',
        )

      const booked = db.bookings.filter(
        (b) =>
          b.providerId === provider.id &&
          b.date === input.date &&
          isActiveStatus(b.status),
      )
      const open = startHoursFor(
        provider.availability,
        input.date,
        input.hours,
        booked,
      )
      if (!open.includes(input.startHour))
        throw new ApiError(
          'CONFLICT',
          'That time was just taken. Please choose another slot.',
        )

      const duplicate = db.bookings.some(
        (b) =>
          b.customerId === session.userId &&
          b.providerId === provider.id &&
          b.date === input.date &&
          isActiveStatus(b.status),
      )
      if (duplicate)
        throw new ApiError(
          'CONFLICT',
          `You already have a booking with ${provider.name} on that day.`,
        )

      const at = now()
      const sequence = ++db.sequence
      const booking: Booking = {
        id: `bk-${sequence}`,
        reference: `CN-${4800 + sequence * 7}`,
        customerId: session.userId,
        providerId: provider.id,
        service: input.service,
        date: input.date,
        startHour: input.startHour,
        hours: input.hours,
        rate: offering.rate,
        total: offering.rate * input.hours,
        notes: input.notes.trim().slice(0, 1000),
        status: 'requested',
        events: [{ status: 'requested', at, by: 'customer' }],
        createdAt: at,
        updatedAt: at,
      }
      db.bookings.push(booking)
      return details(db, booking)
    })
  },

  async updateBookingStatus(id, action, note) {
    await network('write')
    return writeDb((db) => {
      const booking = findBooking(db, id)
      const role = roleIn(booking, requireSession(db))
      applyTransition(booking, action, role, note)
      return details(db, booking)
    })
  },

  async submitReview(bookingId, input) {
    await network('write')
    return writeDb((db) => {
      const session = requireSession(db, 'customer')
      const booking = findBooking(db, bookingId)
      roleIn(booking, session)
      if (booking.status !== 'completed')
        throw new ApiError(
          'CONFLICT',
          'You can review a caregiver once the visit is completed.',
        )
      if (booking.reviewId)
        throw new ApiError('CONFLICT', 'You already reviewed this visit.')
      if (
        !Number.isInteger(input.rating) ||
        input.rating < 1 ||
        input.rating > 5
      )
        throw new ApiError('VALIDATION', 'Choose a rating from 1 to 5 stars.')
      const text = input.text.trim()
      if (text.length < 10)
        throw new ApiError(
          'VALIDATION',
          'Tell other families a little more (10+ characters).',
        )

      const customer = db.customers.find((c) => c.id === session.userId)!
      const review = {
        id: `rv-${++db.sequence}`,
        providerId: booking.providerId,
        authorName: customer.name,
        authorCity: customer.city,
        bookingId: booking.id,
        customerId: customer.id,
        service: booking.service,
        rating: input.rating,
        text: text.slice(0, 1000),
        createdAt: now(),
      }
      db.reviews.push(review)
      booking.reviewId = review.id

      const index = db.providers.findIndex((p) => p.id === booking.providerId)
      db.providers[index] = {
        ...db.providers[index]!,
        ...ratingOf(
          db.reviews.filter((r) => r.providerId === booking.providerId),
        ),
      }
      return details(db, booking)
    })
  },

  subscribe(listener) {
    return onExternalChange(listener)
  },
}

// ─── Demo-only controls ──────────────────────────────────────────────────

const personaDescriptions: Record<string, string> = {
  'sarah-m':
    'Parent of two in Hartford. Has upcoming, pending and past bookings.',
  'michael-t': 'Arranging senior care for his mother in Boston.',
  'ana-p': 'Working parent of twins in Stamford.',
  'maria-l': 'Nanny in West Hartford with a new request waiting.',
  'danielle-r': 'Senior companion in Glastonbury with a request waiting.',
  'marcus-j': 'Home health aide in Boston.',
}

export const mockDemoControls: DemoControls = {
  async listPersonas() {
    await network('instant')
    return readDb((db) => {
      const personas: Persona[] = []
      for (const [id, description] of Object.entries(personaDescriptions)) {
        const customer = db.customers.find((c) => c.id === id)
        const provider = db.providers.find((p) => p.id === id)
        const user = customer ?? provider
        if (!user) continue
        personas.push({
          userId: user.id,
          role: customer ? 'customer' : 'provider',
          name: user.name,
          photo: user.photo,
          city: user.city,
          description,
        })
      }
      return personas
    })
  },

  async signInAs(userId) {
    await network('instant')
    const session = readDb((db) => {
      const customer = db.customers.find((c) => c.id === userId)
      const provider = db.providers.find((p) => p.id === userId)
      const user = customer ?? provider
      if (!user)
        throw new ApiError('NOT_FOUND', 'That demo account doesn’t exist.')
      return {
        userId: user.id,
        role: (customer ? 'customer' : 'provider') as Role,
        name: user.name,
        photo: user.photo,
      }
    })
    writeSession({ userId: session.userId, role: session.role })
    return session
  },

  async actAsCounterparty(bookingId, action) {
    await network('write')
    return writeDb((db) => {
      const booking = findBooking(db, bookingId)
      const role = roleIn(booking, requireSession(db))
      applyTransition(booking, action, otherRole(role), undefined, true)
      return details(db, booking)
    })
  },

  async reset() {
    await network('write')
    resetDb()
  },
}
