import type {
  Provider,
  ProviderSummary,
  SearchParams,
  SearchResult,
  ServiceSlug,
  Suggestion,
} from '@/features/marketplace/api/types'
import { isAvailableAt } from '@/features/marketplace/lib/availability'
import {
  getService,
  pilotCities,
  serviceSlugs,
  serviceSynonyms,
  stateNames,
} from '@/features/marketplace/lib/catalog'
import { pluralize } from '@/features/marketplace/lib/format'

/**
 * Search is a pure function over providers so the mock server and any future
 * offline cache rank results identically. A real backend would do this in its
 * search index; the request/response shapes stay the same.
 */

const stopWords = new Set([
  'a',
  'an',
  'and',
  'for',
  'in',
  'near',
  'my',
  'the',
  'to',
  'of',
  'with',
  'me',
])

export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ')

export const tokenize = (text: string) =>
  normalize(text)
    .split(/\s+/)
    .filter((token) => token && !stopWords.has(token))

/** A query token matches a document token on a prefix in either direction ("babysitters" ↔ "babysitter"). */
function tokenMatches(query: string, doc: string): boolean {
  if (doc.startsWith(query)) return true
  return (
    doc.length >= 4 && query.startsWith(doc) && query.length - doc.length <= 3
  )
}

const documents = new WeakMap<Provider, string[]>()

function searchDocument(provider: Provider): string[] {
  let doc = documents.get(provider)
  if (!doc) {
    const parts = [
      provider.name,
      provider.headline,
      provider.city,
      provider.state,
      stateNames[provider.state],
      provider.zip,
      provider.languages.join(' '),
      ...provider.services.flatMap((offering) => [
        getService(offering.service).title,
        ...getService(offering.service).bullets,
        ...serviceSynonyms[offering.service],
        ...offering.skills,
      ]),
    ]
    doc = [...new Set(tokenize(parts.join(' ')))]
    documents.set(provider, doc)
  }
  return doc
}

/** Share of query tokens found in the provider's document (0–1). */
function textScore(provider: Provider, tokens: string[]): number {
  if (tokens.length === 0) return 1
  const doc = searchDocument(provider)
  const hits = tokens.filter((token) =>
    doc.some((word) => tokenMatches(token, word)),
  )
  return hits.length / tokens.length
}

export function matchesLocation(provider: Provider, location: string): boolean {
  const needle = normalize(location).trim()
  if (!needle) return true
  if (needle.length === 2) return provider.state.toLowerCase() === needle
  return (
    normalize(provider.city).trim() === needle ||
    provider.zip.startsWith(needle) ||
    normalize(stateNames[provider.state]).trim() === needle
  )
}

const rateFor = (provider: Provider, service?: ServiceSlug) => {
  const rates = provider.services
    .filter((offering) => !service || offering.service === service)
    .map((offering) => offering.rate)
  return rates.length ? Math.min(...rates) : Infinity
}

export function toSummary(
  provider: Provider,
  service?: ServiceSlug,
): ProviderSummary {
  return {
    id: provider.id,
    name: provider.name,
    photo: provider.photo,
    headline: provider.headline,
    city: provider.city,
    state: provider.state,
    rating: provider.rating,
    reviewCount: provider.reviewCount,
    yearsExperience: provider.yearsExperience,
    responseHours: provider.responseHours,
    services: provider.services,
    availability: provider.availability,
    backgroundChecked: provider.verifications.some(
      (check) => check.kind === 'background',
    ),
    fromRate: rateFor(provider, service),
  }
}

/** Bayesian-style blend so 5.0 from 3 reviews doesn't outrank 4.9 from 60. */
const confidence = (provider: Provider) =>
  (provider.rating * provider.reviewCount + 4.5 * 8) /
  (provider.reviewCount + 8)

export const defaultResultLimit = 9

export function searchProviders(
  providers: readonly Provider[],
  params: SearchParams,
): SearchResult {
  const tokens = tokenize(params.q ?? '')

  // Every filter except the service filter, so the service tabs can show counts.
  const scored = providers
    .map((provider) => ({ provider, relevance: textScore(provider, tokens) }))
    .filter(({ provider, relevance }) => {
      if (relevance < 1) return false
      if (params.location && !matchesLocation(provider, params.location))
        return false
      if (params.minRating && provider.rating < params.minRating) return false
      if (
        params.verified &&
        !provider.verifications.some((check) => check.kind === 'background')
      )
        return false
      if (
        (params.day !== undefined || params.time) &&
        !isAvailableAt(provider.availability, params.day, params.time)
      )
        return false
      if (params.maxRate && rateFor(provider, params.service) > params.maxRate)
        return false
      return true
    })

  const serviceCounts = Object.fromEntries(
    serviceSlugs.map((slug) => [slug, 0]),
  ) as Record<ServiceSlug, number>
  for (const { provider } of scored)
    for (const offering of provider.services)
      serviceCounts[offering.service] += 1

  const service = params.service
  const matches = service
    ? scored.filter(({ provider }) =>
        provider.services.some((offering) => offering.service === service),
      )
    : scored

  const sorters: Record<
    NonNullable<SearchParams['sort']>,
    (a: Provider, b: Provider) => number
  > = {
    recommended: (a, b) =>
      confidence(b) +
      b.repeatFamilies / 200 -
      (confidence(a) + a.repeatFamilies / 200),
    rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    reviews: (a, b) => b.reviewCount - a.reviewCount,
    'price-low': (a, b) => rateFor(a, service) - rateFor(b, service),
    'price-high': (a, b) => rateFor(b, service) - rateFor(a, service),
  }
  const sort = sorters[params.sort ?? 'recommended']
  matches.sort(
    (a, b) =>
      sort(a.provider, b.provider) ||
      a.provider.name.localeCompare(b.provider.name),
  )

  return {
    providers: matches
      .slice(0, params.limit ?? defaultResultLimit)
      .map(({ provider }) => toSummary(provider, service)),
    total: matches.length,
    totalAllServices: scored.length,
    serviceCounts,
  }
}

/** Services whose title or synonyms start with what the user typed. */
export function matchServices(query: string): ServiceSlug[] {
  const needle = normalize(query).trim()
  if (!needle) return []
  return serviceSlugs.filter((slug) =>
    [getService(slug).title, ...serviceSynonyms[slug]].some((term) => {
      const normalized = normalize(term)
      return (
        normalized.startsWith(needle) ||
        normalized.split(' ').some((word) => word.startsWith(needle))
      )
    }),
  )
}

/** Autocomplete groups: services, caregivers, locations, then a free-text fallback. */
export function buildSuggestions(
  providers: readonly Provider[],
  query: string,
): Suggestion[] {
  const needle = normalize(query).trim()
  if (!needle) return []

  const services: Suggestion[] = matchServices(query)
    .slice(0, 3)
    .map((slug) => {
      const synonym = serviceSynonyms[slug].find((term) =>
        normalize(term).startsWith(needle),
      )
      const title = getService(slug).title
      return {
        kind: 'service',
        id: `service:${slug}`,
        service: slug,
        label:
          synonym && normalize(synonym) !== normalize(title)
            ? capitalize(synonym)
            : title,
        hint: `${title} · ${pluralize(providers.filter((p) => p.services.some((o) => o.service === slug)).length, 'caregiver')}`,
      }
    })

  const people: Suggestion[] = providers
    .filter((provider) =>
      normalize(provider.name)
        .split(' ')
        .some((word) => word.startsWith(needle)),
    )
    .slice(0, 4)
    .map((provider) => ({
      kind: 'provider',
      id: `provider:${provider.id}`,
      providerId: provider.id,
      label: provider.name,
      hint: `${provider.headline} · ${provider.city}`,
      photo: provider.photo,
    }))

  const places: Suggestion[] = pilotCities
    .filter(
      (city) =>
        normalize(city.city).startsWith(needle) ||
        normalize(city.city)
          .split(' ')
          .some((word) => word.startsWith(needle)) ||
        city.zip.startsWith(needle),
    )
    .slice(0, 3)
    .map((city) => ({
      kind: 'location',
      id: `location:${city.city}`,
      location: city.city,
      label: `${city.city}, ${city.state}`,
      hint: pluralize(
        providers.filter((p) => p.city === city.city).length,
        'caregiver',
      ),
    }))

  return [
    ...services,
    ...people,
    ...places,
    {
      kind: 'query',
      id: `query:${needle}`,
      query: query.trim(),
      label: `Search “${query.trim()}”`,
      hint: 'All results',
    },
  ]
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)
