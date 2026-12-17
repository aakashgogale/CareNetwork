import type {
  BookingAction,
  BookingStatus,
  Role,
} from '@/features/marketplace/api/types'

/**
 * The booking state machine. The server enforces it; the UI reads the same
 * table to decide which buttons to show, so the two can never disagree.
 */
export const transitions: Record<
  BookingAction,
  { from: readonly BookingStatus[]; to: BookingStatus; by: readonly Role[] }
> = {
  accept: { from: ['requested'], to: 'accepted', by: ['provider'] },
  decline: { from: ['requested'], to: 'declined', by: ['provider'] },
  confirm: { from: ['accepted'], to: 'confirmed', by: ['customer'] },
  complete: { from: ['confirmed'], to: 'completed', by: ['provider'] },
  cancel: {
    from: ['requested', 'accepted', 'confirmed'],
    to: 'cancelled',
    by: ['customer', 'provider'],
  },
}

export const canPerform = (
  action: BookingAction,
  status: BookingStatus,
  role: Role,
) =>
  transitions[action].from.includes(status) &&
  transitions[action].by.includes(role)

const order: BookingAction[] = [
  'accept',
  'confirm',
  'complete',
  'decline',
  'cancel',
]

export const allowedActions = (
  status: BookingStatus,
  role: Role,
): BookingAction[] => order.filter((action) => canPerform(action, status, role))

export const otherRole = (role: Role): Role =>
  role === 'customer' ? 'provider' : 'customer'

export const actionLabels: Record<BookingAction, string> = {
  accept: 'Accept request',
  decline: 'Decline',
  confirm: 'Confirm booking',
  complete: 'Mark visit completed',
  cancel: 'Cancel booking',
}

/** The happy-path steps shown in the status tracker. */
export const trackerSteps: readonly BookingStatus[] = [
  'requested',
  'accepted',
  'confirmed',
  'completed',
]
