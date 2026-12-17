import type {
  BookingAction,
  BookingDetails,
  CreateBookingInput,
  Customer,
  CustomerProfilePatch,
  DaySlots,
  Persona,
  Provider,
  ProviderProfilePatch,
  ProviderSummary,
  Review,
  ReviewInput,
  SearchParams,
  SearchResult,
  ServiceSlug,
  Session,
  SignUpInput,
  Suggestion,
} from '@/features/marketplace/api/types'

export type ApiErrorCode =
  'UNAUTHENTICATED' | 'FORBIDDEN' | 'NOT_FOUND' | 'CONFLICT' | 'VALIDATION'

/** The only error type the UI expects from the API layer. */
export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError

/**
 * Everything the UI needs from a backend. `mockApi` implements it against
 * localStorage; a real client (REST/GraphQL) implements the same interface and
 * is swapped in at `api/index.ts`. Nothing outside `api/` may depend on how a
 * method is fulfilled.
 */
export interface CareNetworkApi {
  // Discovery
  search(params: SearchParams): Promise<SearchResult>
  suggest(query: string): Promise<Suggestion[]>
  featuredProviders(
    service?: ServiceSlug,
    limit?: number,
  ): Promise<ProviderSummary[]>
  getProvider(id: string): Promise<Provider>
  getReviews(providerId: string): Promise<Review[]>
  getAvailability(
    providerId: string,
    hours: number,
    days?: number,
  ): Promise<DaySlots[]>

  // Session
  getSession(): Promise<Session | null>
  signOut(): Promise<void>
  signUp(input: SignUpInput): Promise<Session>

  // Account (signed in)
  getMyCustomerProfile(): Promise<Customer>
  updateCustomerProfile(patch: CustomerProfilePatch): Promise<Customer>
  updateProviderProfile(patch: ProviderProfilePatch): Promise<Provider>

  // Bookings (signed in, party to the booking)
  listMyBookings(): Promise<BookingDetails[]>
  getBooking(id: string): Promise<BookingDetails>
  createBooking(input: CreateBookingInput): Promise<BookingDetails>
  updateBookingStatus(
    id: string,
    action: BookingAction,
    note?: string,
  ): Promise<BookingDetails>
  submitReview(bookingId: string, input: ReviewInput): Promise<BookingDetails>

  /** Notifies when data changed outside this client (another tab, a push…). */
  subscribe(listener: () => void): () => void
}

/**
 * Demo-only capabilities. These exist so one person can play every role in
 * the simulated marketplace; a production backend does not offer them and
 * `demoControls` is `null` when a real API is configured.
 */
export interface DemoControls {
  listPersonas(): Promise<Persona[]>
  /** Password-less sign-in as one of the seeded personas. */
  signInAs(userId: string): Promise<Session>
  /** Acts on a booking as the other party would (e.g. the caregiver accepting). */
  actAsCounterparty(
    bookingId: string,
    action: BookingAction,
  ): Promise<BookingDetails>
  /** Wipes local changes and restores the seeded data set. */
  reset(): Promise<void>
}
