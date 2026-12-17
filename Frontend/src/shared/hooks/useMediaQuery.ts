import { useCallback, useSyncExternalStore } from 'react'

/**
 * Subscribes to a CSS media query. Re-renders only when the match flips, and
 * reads the correct value on the very first render (no layout flash).
 */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}
