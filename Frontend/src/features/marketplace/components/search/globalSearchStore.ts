import { useSyncExternalStore } from 'react'

/**
 * Open state of the global search palette, kept in a module store so the
 * header (or any keyboard shortcut) can open it without prop drilling and
 * without re-rendering the layout.
 */
let isOpen = false
const listeners = new Set<() => void>()

export function setGlobalSearchOpen(open: boolean) {
  if (isOpen === open) return
  isOpen = open
  listeners.forEach((listener) => listener())
}

export const isGlobalSearchOpen = () => isOpen
export const openGlobalSearch = () => setGlobalSearchOpen(true)
export const closeGlobalSearch = () => setGlobalSearchOpen(false)

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useGlobalSearchOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => isOpen,
    () => false,
  )
