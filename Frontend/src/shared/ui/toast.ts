import { useSyncExternalStore } from 'react'

export type ToastTone = 'success' | 'error' | 'info'
export type Toast = { id: number; tone: ToastTone; message: string }

/**
 * Tiny global toast store. Any code can call `toast.success(...)`; only the
 * <Toaster/> subscribes, so showing a toast never re-renders the page.
 */
let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

export function dismissToast(id: number) {
  toasts = toasts.filter((item) => item.id !== id)
  emit()
}

function show(tone: ToastTone, message: string, duration = 4200) {
  const id = nextId++
  toasts = [...toasts.slice(-2), { id, tone, message }]
  emit()
  window.setTimeout(() => dismissToast(id), duration)
}

export const toast = {
  success: (message: string) => show('success', message),
  error: (message: string) => show('error', message, 6000),
  info: (message: string) => show('info', message),
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Subscribes to the current toasts (used by <Toaster/> only). */
export const useToasts = () =>
  useSyncExternalStore(
    subscribe,
    () => toasts,
    () => toasts,
  )
