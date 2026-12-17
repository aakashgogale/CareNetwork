import type { Suggestion } from '@/features/marketplace/api/types'

/** The last few things this browser searched for (a UI convenience, not account data). */
const KEY = 'carenetwork.recentSearches.v1'
const MAX = 4

export function readRecent(): Suggestion[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as Suggestion[]).slice(0, MAX) : []
  } catch {
    return []
  }
}

export function rememberSearch(suggestion: Suggestion) {
  if (suggestion.kind === 'provider') return
  try {
    const next = [
      suggestion,
      ...readRecent().filter((item) => item.id !== suggestion.id),
    ].slice(0, MAX)
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage unavailable: recent searches are optional.
  }
}
