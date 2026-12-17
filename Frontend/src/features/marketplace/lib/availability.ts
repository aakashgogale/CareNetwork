import type {
  Booking,
  DaySlots,
  HourRange,
  TimeOfDay,
  Weekday,
  WeeklyAvailability,
} from '@/features/marketplace/api/types'
import {
  addDays,
  startOfToday,
  toDateKey,
  weekOrder,
  weekdayOf,
  weekdayShort,
} from '@/features/marketplace/lib/dates'
import { isActiveStatus } from '@/features/marketplace/lib/format'

/** Visit lengths a family can request, in hours. */
export const bookingLengths = [2, 3, 4, 5, 6, 8] as const

/** Days ahead shown in the booking calendar. */
export const bookingWindowDays = 14

/** Requests must start at least this many hours from now. */
const leadHours = 2

export const timeOfDayHours: Record<TimeOfDay, HourRange> = {
  morning: [6, 12],
  afternoon: [12, 17],
  evening: [17, 22],
}

export const timeOfDayLabels: Record<TimeOfDay, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
}

const overlaps = (a: HourRange, b: HourRange) => a[0] < b[1] && b[0] < a[1]

/** True if the weekly schedule has any time on `day` (optionally within `time`). */
export function isAvailableAt(
  weekly: WeeklyAvailability,
  day?: Weekday,
  time?: TimeOfDay,
): boolean {
  const days = day === undefined ? weekOrder : [day]
  return days.some((weekday) =>
    weekly[weekday].some(
      (range) => !time || overlaps(range, timeOfDayHours[time]),
    ),
  )
}

/** "Mon, Tue, Thu" — the weekdays with any availability, Monday first. */
export function availableWeekdays(weekly: WeeklyAvailability): string[] {
  return weekOrder
    .filter((day) => weekly[day].length > 0)
    .map((day) => weekdayShort[day])
}

/** Start hours on one date where a visit of `hours` fits and nothing is booked. */
export function startHoursFor(
  weekly: WeeklyAvailability,
  date: string,
  hours: number,
  booked: readonly Pick<Booking, 'startHour' | 'hours'>[],
  now = new Date(),
): number[] {
  const isToday = date === toDateKey(now)
  const earliest = isToday
    ? now.getHours() + leadHours + (now.getMinutes() > 0 ? 1 : 0)
    : 0
  const starts: number[] = []

  for (const [open, close] of weekly[weekdayOf(date)]) {
    for (
      let start = Math.max(open, earliest);
      start + hours <= close;
      start++
    ) {
      const visit: HourRange = [start, start + hours]
      const clash = booked.some((b) =>
        overlaps(visit, [b.startHour, b.startHour + b.hours]),
      )
      if (!clash) starts.push(start)
    }
  }
  return starts
}

/** Bookable start hours for each of the next `days` days. */
export function buildDaySlots(
  weekly: WeeklyAvailability,
  bookings: readonly Booking[],
  hours: number,
  days = bookingWindowDays,
  now = new Date(),
): DaySlots[] {
  const today = startOfToday()
  const active = bookings.filter((booking) => isActiveStatus(booking.status))

  return Array.from({ length: days }, (_, offset) => {
    const date = toDateKey(addDays(today, offset))
    const booked = active.filter((booking) => booking.date === date)
    return {
      date,
      weekday: weekdayOf(date),
      startHours: startHoursFor(weekly, date, hours, booked, now),
    }
  })
}

/** The weekly grid on profiles: which parts of each day have any availability. */
export function dayparts(
  weekly: WeeklyAvailability,
  day: Weekday,
): Record<TimeOfDay, boolean> {
  return {
    morning: isAvailableAt(weekly, day, 'morning'),
    afternoon: isAvailableAt(weekly, day, 'afternoon'),
    evening: isAvailableAt(weekly, day, 'evening'),
  }
}

/** Inverse of `dayparts`, used by the caregiver schedule editor. */
export function fromDayparts(parts: Record<TimeOfDay, boolean>): HourRange[] {
  const ranges: HourRange[] = []
  for (const time of ['morning', 'afternoon', 'evening'] as const) {
    if (!parts[time]) continue
    const [start, end] = timeOfDayHours[time]
    const last = ranges.at(-1)
    // Merge touching blocks so a full day stays one continuous range.
    if (last && last[1] === start) ranges[ranges.length - 1] = [last[0], end]
    else ranges.push([start, end])
  }
  return ranges
}
