import type { Weekday } from '@/features/marketplace/api/types'

/**
 * Calendar helpers. Bookings are stored as a local calendar date (YYYY-MM-DD)
 * plus a start hour, so they never shift when viewed across timezones.
 */

const pad = (value: number) => String(value).padStart(2, '0')

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDateKey(key: string): Date {
  const [year = 0, month = 1, day = 1] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function startOfToday(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export const weekdayOf = (key: string) => parseDateKey(key).getDay() as Weekday

export const weekdayNames = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

export const weekdayShort = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const

/** Monday-first order for weekly grids. */
export const weekOrder: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 0]

/** 9 → "9am", 13 → "1pm", 12 → "12pm". */
export function formatHour(hour: number): string {
  const suffix = hour >= 12 && hour < 24 ? 'pm' : 'am'
  const display = hour % 12 === 0 ? 12 : hour % 12
  return `${display}${suffix}`
}

export function formatTimeRange(startHour: number, hours: number): string {
  return `${formatHour(startHour)}–${formatHour(startHour + hours)}`
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

const longDateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})

const monthYearFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
})

const timestampFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

/** "Tue, Dec 22" */
export const formatDate = (key: string) => dateFormat.format(parseDateKey(key))
/** "Tuesday, December 22" */
export const formatLongDate = (key: string) =>
  longDateFormat.format(parseDateKey(key))
/** "March 2024" */
export const formatMonthYear = (iso: string) =>
  monthYearFormat.format(new Date(iso))
/** "Dec 22, 3:41 PM" */
export const formatTimestamp = (iso: string) =>
  timestampFormat.format(new Date(iso))

const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })

/** "3 days ago", "in 2 weeks", "yesterday"… */
export function formatRelative(iso: string, now = Date.now()): string {
  const seconds = (new Date(iso).getTime() - now) / 1000
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ]
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size)
      return relative.format(Math.round(seconds / size), unit)
  }
  return 'just now'
}

/** Whether a booking's visit has already started (local time). */
export function hasStarted(
  date: string,
  startHour: number,
  now = new Date(),
): boolean {
  const start = parseDateKey(date)
  start.setHours(startHour)
  return start.getTime() <= now.getTime()
}
