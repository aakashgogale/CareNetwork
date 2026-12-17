import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

/**
 * useState that survives reloads and round trips (e.g. signing in) within the
 * tab, via sessionStorage. Falls back to plain state if storage is blocked.
 */
export function useSessionState<T>(
  key: string,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.sessionStorage.getItem(key)
      return stored ? { ...initial, ...(JSON.parse(stored) as T) } : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Ignore: the draft simply won't persist.
    }
  }, [key, value])

  return [value, setValue]
}

export function clearSessionState(key: string) {
  try {
    window.sessionStorage.removeItem(key)
  } catch {
    // Nothing to clear.
  }
}
