import { Link } from 'react-router-dom'

import type { BookingDetails, Role } from '@/features/marketplace/api/types'
import { StatusPill } from '@/features/marketplace/components/Badges'
import {
  errorMessage,
  useBookingAction,
} from '@/features/marketplace/hooks/queries'
import { getService } from '@/features/marketplace/lib/catalog'
import {
  formatTimeRange,
  parseDateKey,
  weekdayShort,
} from '@/features/marketplace/lib/dates'
import { firstName, formatMoney } from '@/features/marketplace/lib/format'
import { bookingHref } from '@/features/marketplace/lib/searchUrls'
import { Icon } from '@/shared/components/Icon'
import { Avatar } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import { toast } from '@/shared/ui/toast'

const month = new Intl.DateTimeFormat('en-US', { month: 'short' })

/** One booking in the dashboard list, with the single most likely next action inline. */
export function BookingRow({
  booking,
  viewer,
}: {
  booking: BookingDetails
  viewer: Role
}) {
  const action = useBookingAction()
  const date = parseDateKey(booking.date)
  const other = viewer === 'customer' ? booking.provider : booking.customer
  const quick =
    viewer === 'provider' && booking.status === 'requested'
      ? ({ action: 'accept', label: 'Accept' } as const)
      : viewer === 'customer' && booking.status === 'accepted'
        ? ({ action: 'confirm', label: 'Confirm' } as const)
        : null
  const needsReview =
    viewer === 'customer' && booking.status === 'completed' && !booking.review

  return (
    <li className="group rounded-card border-stroke ease-out-expo relative flex flex-wrap items-center gap-x-4 gap-y-3 border bg-white p-3.5 transition-[border-color,box-shadow] duration-300 hover:border-[#c8c8c8] hover:shadow-[0_16px_40px_-28px_rgba(0,0,0,0.35)] sm:flex-nowrap sm:p-4">
      <div className="rounded-btn bg-cream-dark grid w-14 shrink-0 place-items-center py-2 text-center">
        <span className="text-body font-mono text-[0.6rem] tracking-[0.08em] uppercase">
          {weekdayShort[date.getDay()]}
        </span>
        <span className="text-[1.35rem] leading-none">{date.getDate()}</span>
        <span className="text-body font-mono text-[0.6rem] tracking-[0.08em] uppercase">
          {month.format(date)}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={other.name} photo={other.photo} size="sm" />
        <div className="min-w-0">
          {/* The whole row is clickable through this stretched link. */}
          <Link
            className="text-[1rem] after:absolute after:inset-0 after:rounded-[inherit]"
            to={bookingHref(booking.id)}
          >
            {other.name}
          </Link>
          <p className="text-body truncate text-[0.82rem]">
            {getService(booking.service).shortTitle} ·{' '}
            {formatTimeRange(booking.startHour, booking.hours)} ·{' '}
            {formatMoney(booking.total)}
          </p>
        </div>
      </div>

      <div className="relative z-[1] flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
        <StatusPill status={booking.status} />
        {quick ? (
          <Button
            className="px-4 py-2.5 text-[0.85rem]"
            loading={action.isPending}
            onClick={() =>
              action.mutate(
                { id: booking.id, action: quick.action },
                {
                  onSuccess: () =>
                    toast.success(
                      quick.action === 'accept'
                        ? `Accepted ${firstName(booking.customer.name)}’s request.`
                        : `Booking with ${firstName(booking.provider.name)} confirmed.`,
                    ),
                  onError: (error) => toast.error(errorMessage(error)),
                },
              )
            }
          >
            {quick.label}
          </Button>
        ) : needsReview ? (
          <Link
            className="rounded-btn bg-ochre-soft text-heading inline-flex items-center gap-1.5 px-3 py-2 text-[0.82rem]"
            to={bookingHref(booking.id)}
          >
            <Icon name="star" size={14} />
            Leave review
          </Link>
        ) : (
          <Icon
            className="text-body ease-out-expo hidden transition-transform duration-500 group-hover:translate-x-1 sm:block"
            name="chevronRight"
            size={18}
          />
        )}
      </div>
    </li>
  )
}
