import { motion } from 'framer-motion'

import type {
  BookingDetails,
  BookingEvent,
  BookingStatus,
  Role,
} from '@/features/marketplace/api/types'
import { SimulatedTag } from '@/features/marketplace/components/Badges'
import { trackerSteps } from '@/features/marketplace/lib/bookingRules'
import { formatTimestamp } from '@/features/marketplace/lib/dates'
import { firstName, statusLabels } from '@/features/marketplace/lib/format'
import { Icon } from '@/shared/components/Icon'
import { easeOutExpo } from '@/shared/ui/motionUtils'

const stepCopy: Record<BookingStatus, string> = {
  requested: 'Request sent',
  accepted: 'Caregiver accepted',
  confirmed: 'Family confirmed',
  completed: 'Visit completed',
  declined: 'Declined',
  cancelled: 'Cancelled',
}

/** Horizontal (desktop) / vertical (mobile) tracker for the happy path. */
export function BookingTracker({ booking }: { booking: BookingDetails }) {
  const terminal =
    booking.status === 'declined' || booking.status === 'cancelled'
  const reached = new Set(booking.events.map((event) => event.status))
  const currentIndex = trackerSteps.reduce(
    (last, step, index) => (reached.has(step) ? index : last),
    -1,
  )

  return (
    <ol className="grid gap-0 sm:grid-cols-4" aria-label="Booking progress">
      {trackerSteps.map((step, index) => {
        const event = booking.events.find((e) => e.status === step)
        const done = Boolean(event)
        const isCurrent = !terminal && index === currentIndex
        const isNext = !terminal && index === currentIndex + 1
        return (
          <li
            aria-current={isCurrent ? 'step' : undefined}
            className="relative flex gap-3 pb-6 last:pb-0 sm:flex-col sm:gap-3 sm:pr-4 sm:pb-0"
            key={step}
          >
            {/* Connector: vertical on mobile, horizontal from sm up */}
            {index < trackerSteps.length - 1 && (
              <span
                aria-hidden="true"
                className="bg-stroke absolute top-8 bottom-0 left-[0.9375rem] w-px sm:top-[0.9375rem] sm:right-0 sm:bottom-auto sm:left-8 sm:h-px sm:w-auto"
              >
                <motion.span
                  animate={{
                    scaleX: done && index < currentIndex ? 1 : 0,
                    scaleY: done && index < currentIndex ? 1 : 0,
                  }}
                  className="bg-sage absolute inset-0 origin-top-left"
                  initial={false}
                  transition={{ duration: 0.8, ease: easeOutExpo }}
                />
              </span>
            )}
            <span
              className={`relative z-[1] grid h-[1.875rem] w-[1.875rem] shrink-0 place-items-center rounded-full border transition-colors duration-500 ${
                done
                  ? 'bg-sage border-sage text-white'
                  : isNext
                    ? 'border-heading text-heading bg-white'
                    : 'border-stroke text-body/50 bg-white'
              }`}
            >
              {done ? (
                <Icon name="check" size={15} />
              ) : (
                <span className="font-mono text-[0.7rem]">{index + 1}</span>
              )}
              {isNext && (
                <span
                  aria-hidden="true"
                  className="border-heading absolute inset-0 animate-ping rounded-full border opacity-30"
                />
              )}
            </span>
            <span className="min-w-0">
              <span
                className={`block text-[0.92rem] ${done ? 'text-heading' : 'text-body/70'}`}
              >
                {stepCopy[step]}
              </span>
              <span className="text-body block text-[0.78rem]">
                {event ? formatTimestamp(event.at) : isNext ? 'Waiting…' : ' '}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function actorName(event: BookingEvent, booking: BookingDetails, viewer: Role) {
  if (event.by === 'system') return 'CareNetwork'
  if (event.by === viewer) return 'You'
  return firstName(
    event.by === 'provider' ? booking.provider.name : booking.customer.name,
  )
}

const eventVerb: Record<BookingStatus, string> = {
  requested: 'requested this booking',
  accepted: 'accepted the request',
  confirmed: 'confirmed the booking',
  completed: 'marked the visit completed',
  declined: 'declined the request',
  cancelled: 'cancelled the booking',
}

/** Chronological activity log, newest first. */
export function BookingTimeline({
  booking,
  viewer,
}: {
  booking: BookingDetails
  viewer: Role
}) {
  return (
    <ol className="grid gap-5">
      {[...booking.events].reverse().map((event, index) => (
        <li className="flex gap-3" key={`${event.status}-${event.at}`}>
          <span
            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${index === 0 ? 'bg-heading' : 'bg-stroke'}`}
          />
          <div className="min-w-0">
            <p className="text-[0.9rem]">
              <span className="text-heading">
                {actorName(event, booking, viewer)}
              </span>{' '}
              <span className="text-body">{eventVerb[event.status]}</span>
              {event.simulated && (
                <SimulatedTag className="ml-2 align-middle">
                  Simulated
                </SimulatedTag>
              )}
            </p>
            {event.note && (
              <p className="text-body mt-1 text-[0.85rem] italic">
                “{event.note}”
              </p>
            )}
            <time
              className="text-body/70 block text-[0.75rem]"
              dateTime={event.at}
            >
              {formatTimestamp(event.at)} · {statusLabels[event.status]}
            </time>
          </div>
        </li>
      ))}
    </ol>
  )
}
