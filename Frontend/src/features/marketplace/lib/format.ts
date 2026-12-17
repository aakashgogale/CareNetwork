import type { BookingStatus, Role } from '@/features/marketplace/api/types'

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export const formatMoney = (amount: number) => usd.format(amount)

export const formatRating = (rating: number) => rating.toFixed(1)

export const pluralize = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`

export const firstName = (name: string) => name.split(' ')[0] ?? name

export const statusLabels: Record<BookingStatus, string> = {
  requested: 'Requested',
  accepted: 'Accepted',
  confirmed: 'Confirmed',
  completed: 'Completed',
  declined: 'Declined',
  cancelled: 'Cancelled',
}

/** Which side of the booking is expected to act next, if anyone. */
export function awaitingRole(status: BookingStatus): Role | null {
  if (status === 'requested') return 'provider'
  if (status === 'accepted') return 'customer'
  if (status === 'confirmed') return 'provider'
  return null
}

export const isActiveStatus = (status: BookingStatus) =>
  status === 'requested' || status === 'accepted' || status === 'confirmed'
