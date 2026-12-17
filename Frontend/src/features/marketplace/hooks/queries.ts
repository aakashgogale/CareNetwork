import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'

import {
  api,
  demoControls,
  isApiError,
  type BookingAction,
  type BookingDetails,
  type CreateBookingInput,
  type CustomerProfilePatch,
  type ProviderProfilePatch,
  type ReviewInput,
  type SearchParams,
  type ServiceSlug,
  type Session,
  type SignUpInput,
} from '@/features/marketplace/api'

/** Hierarchical keys so related data can be invalidated together. */
export const marketplaceKeys = {
  all: ['marketplace'] as const,
  session: () => [...marketplaceKeys.all, 'session'] as const,
  personas: () => [...marketplaceKeys.all, 'personas'] as const,
  search: (params: SearchParams) =>
    [...marketplaceKeys.all, 'search', params] as const,
  suggest: (query: string) =>
    [...marketplaceKeys.all, 'suggest', query] as const,
  featured: (service?: ServiceSlug, limit?: number) =>
    [...marketplaceKeys.all, 'featured', service ?? 'all', limit] as const,
  provider: (id: string) => [...marketplaceKeys.all, 'provider', id] as const,
  reviews: (id: string) =>
    [...marketplaceKeys.provider(id), 'reviews'] as const,
  availability: (id: string, hours: number) =>
    [...marketplaceKeys.provider(id), 'availability', hours] as const,
  /** Everything scoped to the signed-in user. */
  me: () => [...marketplaceKeys.all, 'me'] as const,
  bookings: () => [...marketplaceKeys.me(), 'bookings'] as const,
  booking: (id: string) => [...marketplaceKeys.me(), 'booking', id] as const,
  customerProfile: () => [...marketplaceKeys.me(), 'customer'] as const,
}

/** Human-readable message for any error thrown by the API layer. */
export function errorMessage(error: unknown): string {
  if (isApiError(error)) return error.message
  return 'Something went wrong. Please try again.'
}

/** Client errors (4xx-style) won't fix themselves, so they're never retried. */
export const shouldRetry = (failureCount: number, error: unknown) =>
  !isApiError(error) && failureCount < 2

// ─── Session ─────────────────────────────────────────────────────────────

export function useSession() {
  return useQuery({
    queryKey: marketplaceKeys.session(),
    queryFn: api.getSession,
    staleTime: Infinity,
  })
}

function useSessionChange() {
  const client = useQueryClient()
  return (session: Session | null) => {
    client.removeQueries({ queryKey: marketplaceKeys.me() })
    client.setQueryData(marketplaceKeys.session(), session)
  }
}

export function usePersonas() {
  return useQuery({
    queryKey: marketplaceKeys.personas(),
    queryFn: () => demoControls?.listPersonas() ?? Promise.resolve([]),
    enabled: demoControls !== null,
    staleTime: Infinity,
  })
}

export function useSignInAs() {
  const onChange = useSessionChange()
  return useMutation({
    mutationFn: (userId: string) => {
      if (!demoControls)
        throw new Error('Persona sign-in is only available in the demo.')
      return demoControls.signInAs(userId)
    },
    onSuccess: onChange,
  })
}

export function useSignUp() {
  const onChange = useSessionChange()
  return useMutation({
    mutationFn: (input: SignUpInput) => api.signUp(input),
    onSuccess: onChange,
  })
}

export function useSignOut() {
  const onChange = useSessionChange()
  return useMutation({
    mutationFn: api.signOut,
    onSuccess: () => onChange(null),
  })
}

// ─── Discovery ───────────────────────────────────────────────────────────

export function useSearch(params: SearchParams) {
  return useQuery({
    queryKey: marketplaceKeys.search(params),
    queryFn: () => api.search(params),
    // Keep showing the last results while filters change: no flashing grid.
    placeholderData: keepPreviousData,
  })
}

export function useSuggestions(query: string) {
  const trimmed = query.trim()
  return useQuery({
    queryKey: marketplaceKeys.suggest(trimmed.toLowerCase()),
    queryFn: () => api.suggest(trimmed),
    enabled: trimmed.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })
}

export function useFeaturedProviders(service?: ServiceSlug, limit = 4) {
  return useQuery({
    queryKey: marketplaceKeys.featured(service, limit),
    queryFn: () => api.featuredProviders(service, limit),
  })
}

export function useProvider(id: string) {
  return useQuery({
    queryKey: marketplaceKeys.provider(id),
    queryFn: () => api.getProvider(id),
  })
}

export function useReviews(id: string) {
  return useQuery({
    queryKey: marketplaceKeys.reviews(id),
    queryFn: () => api.getReviews(id),
  })
}

export function useAvailability(id: string, hours: number) {
  return useQuery({
    queryKey: marketplaceKeys.availability(id, hours),
    queryFn: () => api.getAvailability(id, hours),
    placeholderData: keepPreviousData,
  })
}

// ─── Account & bookings ──────────────────────────────────────────────────

export function useMyBookings(enabled = true) {
  return useQuery({
    queryKey: marketplaceKeys.bookings(),
    queryFn: api.listMyBookings,
    enabled,
  })
}

export function useBooking(id: string, enabled = true) {
  return useQuery({
    queryKey: marketplaceKeys.booking(id),
    queryFn: () => api.getBooking(id),
    enabled,
  })
}

export function useCustomerProfile(enabled = true) {
  return useQuery({
    queryKey: marketplaceKeys.customerProfile(),
    queryFn: api.getMyCustomerProfile,
    enabled,
  })
}

/** After a booking changes: refresh it, the dashboards and the caregiver's calendar. */
function syncBooking(client: QueryClient, booking: BookingDetails) {
  client.setQueryData(marketplaceKeys.booking(booking.id), booking)
  void client.invalidateQueries({ queryKey: marketplaceKeys.bookings() })
  void client.invalidateQueries({
    queryKey: marketplaceKeys.provider(booking.providerId),
  })
}

export function useCreateBooking() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateBookingInput) => api.createBooking(input),
    onSuccess: (booking) => syncBooking(client, booking),
    // A conflict means the calendar we showed is out of date.
    onError: (_error, input) =>
      client.invalidateQueries({
        queryKey: marketplaceKeys.provider(input.providerId),
      }),
  })
}

type ActionInput = { id: string; action: BookingAction; note?: string }

export function useBookingAction() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action, note }: ActionInput) =>
      api.updateBookingStatus(id, action, note),
    onSuccess: (booking) => syncBooking(client, booking),
    onError: (_error, { id }) =>
      client.invalidateQueries({ queryKey: marketplaceKeys.booking(id) }),
  })
}

/** DEMO ONLY: performs the other party's step so one person can walk the whole flow. */
export function useSimulateCounterparty() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action }: ActionInput) => {
      if (!demoControls)
        throw new Error('Simulation is only available in the demo.')
      return demoControls.actAsCounterparty(id, action)
    },
    onSuccess: (booking) => syncBooking(client, booking),
  })
}

export function useSubmitReview() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      bookingId,
      input,
    }: {
      bookingId: string
      input: ReviewInput
    }) => api.submitReview(bookingId, input),
    onSuccess: (booking) => {
      syncBooking(client, booking)
      // Ratings feed search ranking and featured lists.
      void client.invalidateQueries({
        queryKey: [...marketplaceKeys.all, 'search'],
      })
      void client.invalidateQueries({
        queryKey: [...marketplaceKeys.all, 'featured'],
      })
    },
  })
}

export function useUpdateCustomerProfile() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (patch: CustomerProfilePatch) =>
      api.updateCustomerProfile(patch),
    onSuccess: (customer) => {
      client.setQueryData(marketplaceKeys.customerProfile(), customer)
      void client.invalidateQueries({ queryKey: marketplaceKeys.session() })
    },
  })
}

export function useUpdateProviderProfile() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (patch: ProviderProfilePatch) =>
      api.updateProviderProfile(patch),
    onSuccess: (provider) => {
      client.setQueryData(marketplaceKeys.provider(provider.id), provider)
      void client.invalidateQueries({
        queryKey: marketplaceKeys.provider(provider.id),
      })
      void client.invalidateQueries({
        queryKey: [...marketplaceKeys.all, 'search'],
      })
      void client.invalidateQueries({
        queryKey: [...marketplaceKeys.all, 'featured'],
      })
      void client.invalidateQueries({ queryKey: marketplaceKeys.session() })
    },
  })
}

export function useResetDemo() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => {
      if (!demoControls) throw new Error('Reset is only available in the demo.')
      return demoControls.reset()
    },
    onSuccess: () => client.resetQueries({ queryKey: marketplaceKeys.all }),
  })
}
