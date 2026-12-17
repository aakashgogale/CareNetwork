import { motion } from 'framer-motion'
import { useId, useState, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'

import {
  demoControls,
  isApiError,
  type BookingAction,
  type BookingDetails,
  type Role,
} from '@/features/marketplace/api'
import {
  DemoBox,
  SimulatedTag,
  StatusPill,
} from '@/features/marketplace/components/Badges'
import {
  BookingTimeline,
  BookingTracker,
} from '@/features/marketplace/components/booking/BookingProgress'
import { ReviewForm } from '@/features/marketplace/components/booking/ReviewForm'
import {
  PageShell,
  StateMessage,
} from '@/features/marketplace/components/PageShell'
import {
  errorMessage,
  useBooking,
  useBookingAction,
  useSession,
  useSimulateCounterparty,
} from '@/features/marketplace/hooks/queries'
import {
  actionLabels,
  allowedActions,
  otherRole,
} from '@/features/marketplace/lib/bookingRules'
import { getService } from '@/features/marketplace/lib/catalog'
import {
  formatLongDate,
  formatTimeRange,
} from '@/features/marketplace/lib/dates'
import {
  firstName,
  formatMoney,
  pluralize,
} from '@/features/marketplace/lib/format'
import { providerHref, searchHref } from '@/features/marketplace/lib/searchUrls'
import { Icon } from '@/shared/components/Icon'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { Avatar, Skeleton } from '@/shared/ui/Avatar'
import { Button, ButtonLink } from '@/shared/ui/Button'
import { inputClasses } from '@/shared/ui/Field'
import { easeOutExpo } from '@/shared/ui/motionUtils'
import { RatingStars } from '@/shared/ui/RatingStars'
import { Subheading } from '@/shared/ui/Subheading'
import { toast } from '@/shared/ui/toast'

function headline(
  booking: BookingDetails,
  viewer: Role,
): { title: string; text: string } {
  const provider = firstName(booking.provider.name)
  const customer = firstName(booking.customer.name)
  const when = `${formatLongDate(booking.date)}, ${formatTimeRange(booking.startHour, booking.hours)}`

  if (viewer === 'customer') {
    switch (booking.status) {
      case 'requested':
        return {
          title: `Request sent to ${provider}`,
          text: `${provider} usually responds within ${pluralize(booking.provider.responseHours, 'hour')}. Once the request is accepted, you confirm it here.`,
        }
      case 'accepted':
        return {
          title: `${provider} accepted. Confirm your booking`,
          text: `Confirm to lock in ${when}.`,
        }
      case 'confirmed':
        return { title: `You’re all set with ${provider}`, text: when }
      case 'completed':
        return booking.review
          ? {
              title: 'Visit completed',
              text: 'Thanks for reviewing. It helps other families choose with confidence.',
            }
          : {
              title: 'Visit completed',
              text: `How did it go? A quick review helps ${provider} and other families.`,
            }
      case 'declined':
        return {
          title: `${provider} can’t make this one`,
          text: 'No charge. Plenty of other caregivers are available.',
        }
      case 'cancelled':
        return { title: 'Booking cancelled', text: 'Nothing was charged.' }
    }
  }
  switch (booking.status) {
    case 'requested':
      return {
        title: `New request from ${customer}`,
        text: 'Accept or decline. Families appreciate a quick reply.',
      }
    case 'accepted':
      return {
        title: `Waiting for ${customer} to confirm`,
        text: `You accepted ${when}.`,
      }
    case 'confirmed':
      return { title: `Booking confirmed with ${customer}`, text: when }
    case 'completed':
      return {
        title: 'Visit completed',
        text: booking.review
          ? `${customer} left you a review.`
          : `${customer} can now leave a review.`,
      }
    case 'declined':
      return {
        title: 'You declined this request',
        text: `${customer} has been notified.`,
      }
    case 'cancelled':
      return {
        title: 'Booking cancelled',
        text: 'This time is open on your calendar again.',
      }
  }
}

const destructive = new Set<BookingAction>(['decline', 'cancel'])

function BookingActions({
  booking,
  viewer,
}: {
  booking: BookingDetails
  viewer: Role
}) {
  const noteId = useId()
  const action = useBookingAction()
  const [confirming, setConfirming] = useState<BookingAction | null>(null)
  const [note, setNote] = useState('')
  const actions = allowedActions(booking.status, viewer)
  if (actions.length === 0) return null

  const run = (next: BookingAction) =>
    action.mutate(
      { id: booking.id, action: next, note },
      {
        onSuccess: (updated) => {
          setConfirming(null)
          setNote('')
          toast.success(
            {
              accept: `Accepted. ${firstName(updated.customer.name)} will be asked to confirm.`,
              decline: 'Request declined.',
              confirm: `Confirmed! ${firstName(updated.provider.name)} is booked.`,
              complete: 'Visit marked as completed.',
              cancel: 'Booking cancelled.',
            }[next],
          )
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    )

  if (confirming) {
    return (
      <div className="rounded-card border-rust/30 bg-rust-soft/50 border p-4">
        <p className="text-heading text-[0.95rem]">
          {confirming === 'decline'
            ? 'Decline this request?'
            : 'Cancel this booking?'}
        </p>
        <label className="text-body mt-3 block text-[0.82rem]" htmlFor={noteId}>
          Add a note for{' '}
          {firstName(
            viewer === 'customer'
              ? booking.provider.name
              : booking.customer.name,
          )}{' '}
          (optional)
        </label>
        <textarea
          className={`${inputClasses} mt-1.5 min-h-20`}
          id={noteId}
          maxLength={500}
          onChange={(event) => setNote(event.target.value)}
          value={note}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            loading={action.isPending}
            onClick={() => run(confirming)}
            tone="rust"
            variant="tone"
          >
            {confirming === 'decline' ? 'Yes, decline' : 'Yes, cancel'}
          </Button>
          <Button
            disabled={action.isPending}
            onClick={() => setConfirming(null)}
            variant="outline"
          >
            Keep booking
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((next) =>
        destructive.has(next) ? (
          <Button
            disabled={action.isPending}
            key={next}
            onClick={() => setConfirming(next)}
            variant="outline"
          >
            {actionLabels[next]}
          </Button>
        ) : (
          <Button
            key={next}
            loading={action.isPending && action.variables?.action === next}
            onClick={() => run(next)}
          >
            {actionLabels[next]}
          </Button>
        ),
      )}
    </div>
  )
}

/** Demo-only: lets one person play the other side of the booking. */
function CounterpartySimulator({
  booking,
  viewer,
}: {
  booking: BookingDetails
  viewer: Role
}) {
  const simulate = useSimulateCounterparty()
  if (!demoControls) return null
  const other = otherRole(viewer)
  const actions = allowedActions(booking.status, other).filter(
    (action) => action !== 'cancel',
  )
  if (actions.length === 0) return null
  const name = firstName(
    other === 'provider' ? booking.provider.name : booking.customer.name,
  )
  const verbs: Record<BookingAction, string> = {
    accept: `${name} accepts`,
    decline: `${name} declines`,
    confirm: `${name} confirms`,
    complete: `${name} completes the visit`,
    cancel: `${name} cancels`,
  }

  return (
    <DemoBox title={`Play ${name}’s side`}>
      <p className="text-body text-[0.85rem]">
        In the real product {name} responds from their own account and you’d get
        a notification. Here you can simulate the response instantly.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button
            className="max-w-full px-4 py-2.5 text-left text-[0.85rem] leading-snug whitespace-normal!"
            key={action}
            loading={
              simulate.isPending && simulate.variables?.action === action
            }
            onClick={() =>
              simulate.mutate(
                { id: booking.id, action },
                {
                  onSuccess: () => toast.info(`Simulated: ${verbs[action]}.`),
                  onError: (error) => toast.error(errorMessage(error)),
                },
              )
            }
            variant={action === 'decline' ? 'outline' : 'light'}
          >
            Simulate: {verbs[action]}
          </Button>
        ))}
      </div>
    </DemoBox>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-stroke flex items-start justify-between gap-4 border-b py-3 last:border-b-0">
      <dt className="text-body text-[0.85rem]">{label}</dt>
      <dd className="text-right text-[0.92rem]">{children}</dd>
    </div>
  )
}

export function BookingPage() {
  const { bookingId = '' } = useParams()
  const location = useLocation()
  const session = useSession()
  const signedIn = Boolean(session.data)
  const booking = useBooking(bookingId, signedIn)
  const justRequested = (location.state as { justRequested?: boolean } | null)
    ?.justRequested
  useDocumentTitle(
    booking.data ? `Booking ${booking.data.reference}` : 'Booking',
  )

  if (!session.isPending && !signedIn) {
    return (
      <PageShell>
        <StateMessage
          actions={
            <ButtonLink
              to={`/account?next=${encodeURIComponent(location.pathname)}`}
            >
              Sign in
            </ButtonLink>
          }
          icon={<Icon name="lock" />}
          title="Sign in to view this booking"
        >
          Bookings are private to the family and caregiver involved.
        </StateMessage>
      </PageShell>
    )
  }

  if (booking.isError) {
    const code = isApiError(booking.error) ? booking.error.code : null
    return (
      <PageShell>
        <StateMessage
          actions={
            code === 'FORBIDDEN' ? (
              <ButtonLink
                to={`/account?next=${encodeURIComponent(location.pathname)}`}
              >
                Switch account
              </ButtonLink>
            ) : (
              <ButtonLink to="/account">Go to my bookings</ButtonLink>
            )
          }
          icon={<Icon name={code === 'FORBIDDEN' ? 'lock' : 'alert'} />}
          title={
            code === 'NOT_FOUND'
              ? 'Booking not found'
              : code === 'FORBIDDEN'
                ? 'This booking belongs to another account'
                : 'We couldn’t load this booking'
          }
        >
          {errorMessage(booking.error)}
        </StateMessage>
      </PageShell>
    )
  }

  const data = booking.data
  const viewer = session.data?.role ?? 'customer'

  if (!data) {
    return (
      <PageShell>
        <div className="grid gap-4 pt-10">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-14 w-2/3" />
          <Skeleton className="rounded-card mt-6 h-64 w-full" />
        </div>
      </PageShell>
    )
  }

  const copy = headline(data, viewer)
  const service = getService(data.service)
  const terminal = data.status === 'declined' || data.status === 'cancelled'
  const counterpart =
    viewer === 'customer'
      ? {
          name: data.provider.name,
          photo: data.provider.photo,
          meta: data.provider.headline,
          href: providerHref(data.provider.id),
        }
      : {
          name: data.customer.name,
          photo: data.customer.photo,
          meta: `Family · ${data.customer.city}`,
          href: undefined,
        }

  return (
    <PageShell>
      <div className="flex items-center justify-between gap-3 pt-6 lg:pt-10">
        <Link
          className="group text-body hover:text-heading inline-flex items-center gap-2 py-2 text-[0.9rem] transition-colors"
          to="/account"
        >
          <Icon
            className="ease-out-expo transition-transform duration-500 group-hover:-translate-x-1"
            name="chevronLeft"
            size={16}
          />
          My bookings
        </Link>
        <SimulatedTag>Demo booking</SimulatedTag>
      </div>

      {justRequested && data.status === 'requested' && (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="rounded-card bg-sage mt-4 flex items-center gap-3 p-4 text-white"
          initial={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.6, ease: easeOutExpo }}
        >
          <motion.span
            animate={{ scale: 1 }}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20"
            initial={{ scale: 0.4 }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 18,
              delay: 0.15,
            }}
          >
            <Icon name="check" size={18} />
          </motion.span>
          <p className="text-[0.95rem]">
            Your request is in. Reference{' '}
            <span className="font-mono">{data.reference}</span>. Track every
            step on this page.
          </p>
        </motion.div>
      )}

      <header className="mt-8 lg:mt-10">
        <div className="flex flex-wrap items-center gap-3">
          <Subheading className="text-body">
            Booking {data.reference}
          </Subheading>
          <StatusPill status={data.status} />
        </div>
        <h1 className="mt-4 max-w-4xl text-[clamp(2.1rem,4.6vw,3.8rem)]">
          {copy.title}
        </h1>
        <p className="text-body mt-3 max-w-2xl text-[1.02rem]">{copy.text}</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
        <div className="grid min-w-0 content-start gap-6">
          <section
            aria-label="Status"
            className="rounded-card border-stroke border bg-white p-5 sm:p-6"
          >
            {terminal ? (
              <div className="flex items-start gap-3">
                <span className="bg-rust-soft text-rust grid h-9 w-9 shrink-0 place-items-center rounded-full">
                  <Icon name="close" size={16} />
                </span>
                <div>
                  <p className="text-[1rem]">
                    {data.status === 'declined'
                      ? 'This request was declined'
                      : 'This booking was cancelled'}
                  </p>
                  {data.events.at(-1)?.note && (
                    <p className="text-body mt-1 text-[0.9rem] italic">
                      “{data.events.at(-1)?.note}”
                    </p>
                  )}
                  {viewer === 'customer' && (
                    <ButtonLink
                      className="mt-4"
                      to={searchHref({
                        service: data.service,
                        location: data.provider.city,
                      })}
                    >
                      Find another caregiver
                    </ButtonLink>
                  )}
                </div>
              </div>
            ) : (
              <BookingTracker booking={data} />
            )}
            {!terminal && allowedActions(data.status, viewer).length > 0 && (
              <div className="border-stroke mt-6 border-t pt-5">
                <BookingActions booking={data} viewer={viewer} />
              </div>
            )}
          </section>

          <CounterpartySimulator booking={data} viewer={viewer} />

          {data.status === 'completed' && (
            <section className="rounded-card border-stroke border bg-white p-5 sm:p-6">
              <h2 className="mb-5 text-[1.4rem]">
                {data.review
                  ? viewer === 'customer'
                    ? 'Your review'
                    : 'Review from the family'
                  : 'Leave a review'}
              </h2>
              {data.review ? (
                <div>
                  <RatingStars rating={data.review.rating} size={16} />
                  <p className="text-body mt-3 text-[0.98rem] leading-relaxed">
                    “{data.review.text}”
                  </p>
                  {viewer === 'customer' && (
                    <Link
                      className="text-body hover:text-heading mt-4 inline-flex items-center gap-1.5 text-[0.85rem] underline underline-offset-4"
                      to={`${providerHref(data.provider.id)}#reviews`}
                    >
                      See it on {firstName(data.provider.name)}’s profile
                    </Link>
                  )}
                </div>
              ) : viewer === 'customer' ? (
                <ReviewForm booking={data} />
              ) : (
                <p className="text-body text-[0.92rem]">
                  {firstName(data.customer.name)} hasn’t reviewed this visit
                  yet.
                </p>
              )}
            </section>
          )}

          <section className="rounded-card border-stroke border bg-white p-5 sm:p-6">
            <h2 className="mb-5 text-[1.4rem]">Activity</h2>
            <BookingTimeline booking={data} viewer={viewer} />
          </section>
        </div>

        <aside className="min-w-0">
          <div className="rounded-card border-stroke border bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center gap-3">
              <Avatar
                name={counterpart.name}
                photo={counterpart.photo}
                size="md"
              />
              <div className="min-w-0">
                {counterpart.href ? (
                  <Link
                    className="text-[1.1rem] hover:underline"
                    to={counterpart.href}
                  >
                    {counterpart.name}
                  </Link>
                ) : (
                  <p className="text-[1.1rem]">{counterpart.name}</p>
                )}
                <p className="text-body truncate text-[0.85rem]">
                  {counterpart.meta}
                </p>
              </div>
            </div>
            <dl className="mt-5">
              <Detail label="Service">{service.title}</Detail>
              <Detail label="Date">{formatLongDate(data.date)}</Detail>
              <Detail label="Time">
                {formatTimeRange(data.startHour, data.hours)}
              </Detail>
              <Detail label="Length">{pluralize(data.hours, 'hour')}</Detail>
              <Detail label="Location">
                {data.customer.city}
                {data.customer.state ? `, ${data.customer.state}` : ''}
              </Detail>
            </dl>
            {data.notes && (
              <div className="bg-cream-dark rounded-btn mt-4 p-3.5">
                <Subheading className="text-body block">Notes</Subheading>
                <p className="mt-1.5 text-[0.88rem] leading-relaxed">
                  {data.notes}
                </p>
              </div>
            )}
            <div className="border-stroke mt-5 grid gap-2 border-t pt-4 text-[0.9rem]">
              <div className="flex justify-between">
                <span className="text-body">
                  {formatMoney(data.rate)} × {pluralize(data.hours, 'hour')}
                </span>
                <span>{formatMoney(data.total)}</span>
              </div>
              <div className="flex justify-between text-[1.05rem]">
                <span>Total</span>
                <span>{formatMoney(data.total)}</span>
              </div>
              <p className="text-body mt-1 flex flex-wrap items-center gap-2 text-[0.78rem]">
                <SimulatedTag>No payment</SimulatedTag>
                Demo only, no card on file.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </PageShell>
  )
}
