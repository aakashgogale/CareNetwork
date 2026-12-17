import type {
  SearchParams,
  SearchSort,
  Suggestion,
  TimeOfDay,
  Weekday,
} from '@/features/marketplace/api/types'
import { isServiceSlug } from '@/features/marketplace/lib/catalog'

export const SEARCH_PATH = '/find-care/search'

/** Filters as they live in the URL, so every search is shareable and Back works. */
export type SearchFilters = Omit<SearchParams, 'limit'>

const sorts: readonly SearchSort[] = [
  'recommended',
  'rating',
  'price-low',
  'price-high',
  'reviews',
]
const times: readonly TimeOfDay[] = ['morning', 'afternoon', 'evening']

const toNumber = (value: string | null) => {
  if (value === null || value.trim() === '') return undefined
  const number = Number(value)
  return Number.isFinite(number) ? number : undefined
}

/** Parses untrusted query-string values into valid filters, dropping anything malformed. */
export function parseFilters(params: URLSearchParams): SearchFilters {
  const service = params.get('service')
  const sort = params.get('sort') as SearchSort | null
  const time = params.get('time') as TimeOfDay | null
  const day = toNumber(params.get('day'))
  const maxRate = toNumber(params.get('maxRate'))
  const minRating = toNumber(params.get('minRating'))

  return {
    q: params.get('q')?.trim() || undefined,
    service: isServiceSlug(service) ? service : undefined,
    location: params.get('location')?.trim() || undefined,
    maxRate:
      maxRate && maxRate >= 10 && maxRate <= 100
        ? Math.round(maxRate)
        : undefined,
    minRating:
      minRating && minRating > 0 && minRating <= 5 ? minRating : undefined,
    day:
      day !== undefined && Number.isInteger(day) && day >= 0 && day <= 6
        ? (day as Weekday)
        : undefined,
    time: time && times.includes(time) ? time : undefined,
    verified: params.get('verified') === 'true' || undefined,
    sort:
      sort && sorts.includes(sort) && sort !== 'recommended' ? sort : undefined,
  }
}

export function serializeFilters(filters: SearchFilters): URLSearchParams {
  const params = new URLSearchParams()
  const order: (keyof SearchFilters)[] = [
    'q',
    'service',
    'location',
    'maxRate',
    'minRating',
    'day',
    'time',
    'verified',
    'sort',
  ]
  for (const key of order) {
    const value = filters[key]
    if (value === undefined || value === '' || value === false) continue
    if (key === 'sort' && value === 'recommended') continue
    params.set(key, String(value))
  }
  return params
}

export function searchHref(filters: SearchFilters = {}): string {
  const query = serializeFilters(filters).toString()
  return query ? `${SEARCH_PATH}?${query}` : SEARCH_PATH
}

export const providerHref = (id: string) => `/caregivers/${id}`
export const bookingHref = (id: string) => `/bookings/${id}`

/** Where choosing an autocomplete suggestion takes you. */
export function suggestionHref(suggestion: Suggestion): string {
  switch (suggestion.kind) {
    case 'service':
      return searchHref({ service: suggestion.service })
    case 'provider':
      return providerHref(suggestion.providerId)
    case 'location':
      return searchHref({ location: suggestion.location })
    case 'query':
      return searchHref({ q: suggestion.query })
  }
}

/** Number of filters (beyond the text query and service tab) currently narrowing results. */
export function countRefinements(filters: SearchFilters): number {
  return [
    filters.location,
    filters.maxRate,
    filters.minRating,
    filters.day,
    filters.time,
    filters.verified,
  ].filter((value) => value !== undefined).length
}
