import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  parseFilters,
  serializeFilters,
  type SearchFilters,
} from '@/features/marketplace/lib/searchUrls'

/**
 * Search filters backed by the URL query string. Refinements replace the
 * current history entry (so Back leaves the search instead of undoing every
 * click), while a new text search pushes one.
 */
export function useSearchFilters() {
  const [params, setParams] = useSearchParams()
  const queryString = params.toString()
  const filters = useMemo(
    () => parseFilters(new URLSearchParams(queryString)),
    [queryString],
  )

  const update = useCallback(
    (patch: Partial<SearchFilters>, options: { push?: boolean } = {}) => {
      setParams(
        (current) => serializeFilters({ ...parseFilters(current), ...patch }),
        { replace: !options.push, preventScrollReset: true },
      )
    },
    [setParams],
  )

  const reset = useCallback(
    (keep: Partial<SearchFilters> = {}) =>
      setParams(serializeFilters(keep), { replace: true }),
    [setParams],
  )

  return { filters, update, reset }
}
