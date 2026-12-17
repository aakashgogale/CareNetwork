import { useId } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import type { Provider, ServiceSlug } from '@/features/marketplace/api/types'
import { SimulatedTag } from '@/features/marketplace/components/Badges'
import {
  errorMessage,
  useAvailability,
  useCreateBooking,
  useSession,
} from '@/features/marketplace/hooks/queries'
import { bookingLengths } from '@/features/marketplace/lib/availability'
import { getService } from '@/features/marketplace/lib/catalog'
import {
  formatHour,
  formatLongDate,
  parseDateKey,
  weekdayShort,
} from '@/features/marketplace/lib/dates'
import {
  firstName,
  formatMoney,
  pluralize,
} from '@/features/marketplace/lib/format'
import { bookingHref } from '@/features/marketplace/lib/searchUrls'
import { Icon } from '@/shared/components/Icon'
import {
  clearSessionState,
  useSessionState,
} from '@/shared/hooks/useSessionState'
import { Skeleton } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import {
  ChoiceChip,
  GroupLabel,
  inputClasses,
  SelectChevron,
} from '@/shared/ui/Field'
import { Subheading } from '@/shared/ui/Subheading'
import { toast } from '@/shared/ui/toast'

type Draft = {
  service: ServiceSlug | null
  hours: number
  date: string | null
  startHour: number | null
  notes: string
}

/**
 * Request-a-booking form: service, length, day and start time from live
 * availability, plus notes and a price breakdown. The draft survives a trip
 * through sign-in so nobody has to start over.
 */
export function BookingCard({ provider }: { provider: Provider }) {
  const navigate = useNavigate()
  const location = useLocation()
  const ids = useId()
  const draftKey = `carenetwork.bookingDraft.${provider.id}`
  const [draft, setDraft] = useSessionState<Draft>(draftKey, {
    service: null,
    hours: 3,
    date: null,
    startHour: null,
    notes: '',
  })
  const patch = (next: Partial<Draft>) =>
    setDraft((current) => ({ ...current, ...next }))

  const session = useSession()
  const availability = useAvailability(provider.id, draft.hours)
  const createBooking = useCreateBooking()

  // Derived selections: fall back to sensible choices whenever the stored one isn't valid anymore.
  const offering =
    provider.services.find((o) => o.service === draft.service) ??
    provider.services[0]!
  const days = availability.data ?? []
  const openDays = days.filter((day) => day.startHours.length > 0)
  const day =
    days.find((d) => d.date === draft.date && d.startHours.length > 0) ??
    openDays[0]
  const startHour =
    day && draft.startHour !== null && day.startHours.includes(draft.startHour)
      ? draft.startHour
      : null
  const total = offering.rate * draft.hours
  const ready = Boolean(day && startHour !== null)

  const signedInAs = session.data?.role
  const next = `${location.pathname}#book`

  const submit = () => {
    if (!day || startHour === null) return
    createBooking.mutate(
      {
        providerId: provider.id,
        service: offering.service,
        date: day.date,
        startHour,
        hours: draft.hours,
        notes: draft.notes,
      },
      {
        onSuccess: (booking) => {
          clearSessionState(draftKey)
          toast.success(`Request sent to ${firstName(provider.name)}`)
          navigate(bookingHref(booking.id), { state: { justRequested: true } })
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    )
  }

  return (
    <section
      aria-labelledby={`${ids}-title`}
      className="rounded-card border-stroke scroll-mt-24 border bg-white p-5 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] sm:p-6"
      id="book"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[1.5rem]" id={`${ids}-title`}>
            Request a booking
          </h2>
          <p className="text-body mt-1 text-[0.85rem]">
            {firstName(provider.name)} usually responds within{' '}
            {pluralize(provider.responseHours, 'hour')}.
          </p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-[1.5rem] leading-none">
            {formatMoney(offering.rate)}
          </span>
          <Subheading className="text-body">per hour</Subheading>
        </p>
      </div>

      <div className="mt-6 grid gap-6">
        {provider.services.length > 1 && (
          <div>
            <GroupLabel>Service</GroupLabel>
            <div className="relative">
              <select
                aria-label="Service"
                className={`${inputClasses} appearance-none pr-9`}
                onChange={(event) =>
                  patch({ service: event.target.value as ServiceSlug })
                }
                value={offering.service}
              >
                {provider.services.map((o) => (
                  <option key={o.service} value={o.service}>
                    {getService(o.service).title} · {formatMoney(o.rate)}/hr
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>
          </div>
        )}

        <fieldset>
          <legend className="contents">
            <GroupLabel>Visit length</GroupLabel>
          </legend>
          <div className="grid grid-cols-6 gap-1.5">
            {bookingLengths.map((hours) => (
              <ChoiceChip
                className="justify-center px-0"
                key={hours}
                onClick={() => patch({ hours })}
                selected={draft.hours === hours}
              >
                {hours}h
              </ChoiceChip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="contents">
            <GroupLabel>Day</GroupLabel>
          </legend>
          {availability.isPending ? (
            <Skeleton className="h-16 w-full" />
          ) : (
            <div
              className="no-scrollbar -mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1"
              data-lenis-prevent
            >
              {days.map((option) => {
                const date = parseDateKey(option.date)
                const selected = option.date === day?.date
                const disabled = option.startHours.length === 0
                return (
                  <button
                    aria-label={`${formatLongDate(option.date)}${disabled ? ', unavailable' : ''}`}
                    aria-pressed={selected}
                    className={`rounded-btn ease-out-expo grid w-14 shrink-0 snap-start place-items-center gap-0.5 border py-2 transition-[background-color,border-color,color,scale] duration-300 active:scale-[0.97] ${
                      selected
                        ? 'bg-charcoal border-charcoal text-white'
                        : disabled
                          ? 'border-stroke/60 text-body/35 cursor-not-allowed bg-transparent line-through'
                          : 'border-stroke hover:border-heading bg-white'
                    }`}
                    disabled={disabled}
                    key={option.date}
                    onClick={() =>
                      patch({ date: option.date, startHour: null })
                    }
                    type="button"
                  >
                    <span className="font-mono text-[0.6rem] tracking-[0.08em] uppercase opacity-80">
                      {weekdayShort[option.weekday]}
                    </span>
                    <span className="text-[1.05rem] leading-none">
                      {date.getDate()}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
          {!availability.isPending && openDays.length === 0 && (
            <p className="text-body mt-2 text-[0.85rem]">
              No {draft.hours}-hour openings in the next two weeks. Try a
              shorter visit.
            </p>
          )}
        </fieldset>

        {day && (
          <fieldset>
            <legend className="contents">
              <GroupLabel>Start time · {formatLongDate(day.date)}</GroupLabel>
            </legend>
            <div
              className={`grid grid-cols-4 gap-1.5 transition-opacity ${availability.isPlaceholderData ? 'opacity-50' : ''}`}
            >
              {day.startHours.map((hour) => (
                <ChoiceChip
                  className="justify-center px-0"
                  key={hour}
                  onClick={() => patch({ date: day.date, startHour: hour })}
                  selected={startHour === hour}
                >
                  {formatHour(hour)}
                </ChoiceChip>
              ))}
            </div>
          </fieldset>
        )}

        <div className="grid gap-1.5">
          <label
            className="text-heading text-[0.85rem]"
            htmlFor={`${ids}-notes`}
          >
            Notes for {firstName(provider.name)}{' '}
            <span className="text-body/70">(optional)</span>
          </label>
          <textarea
            className={`${inputClasses} min-h-24 resize-y`}
            id={`${ids}-notes`}
            maxLength={1000}
            onChange={(event) => patch({ notes: event.target.value })}
            placeholder="Ages, routines, allergies, pets, parking…"
            value={draft.notes}
          />
        </div>

        <div className="bg-cream-dark rounded-btn grid gap-2 p-4 text-[0.9rem]">
          <div className="flex justify-between">
            <span className="text-body">
              {formatMoney(offering.rate)} × {pluralize(draft.hours, 'hour')}
            </span>
            <span>{formatMoney(total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-body">Booking fee</span>
            <span>{formatMoney(0)}</span>
          </div>
          <div className="border-stroke flex items-center justify-between border-t pt-2">
            <span>Estimated total</span>
            <span className="text-[1.15rem]">{formatMoney(total)}</span>
          </div>
          <p className="text-body flex flex-wrap items-center gap-2 pt-1 text-[0.78rem]">
            <SimulatedTag>No payment</SimulatedTag>
            Nothing is charged in this demo. Real payments would be collected
            after the visit.
          </p>
        </div>

        {signedInAs === 'provider' ? (
          <div className="rounded-btn bg-ochre-soft text-heading p-4 text-[0.88rem]">
            You’re signed in as a caregiver. Switch to a family account to
            request bookings.
            <Link
              className="mt-2 flex items-center gap-1.5 underline underline-offset-4"
              to={`/account?next=${encodeURIComponent(next)}`}
            >
              Switch account <Icon name="arrowRight" size={14} />
            </Link>
          </div>
        ) : signedInAs === 'customer' ? (
          <Button
            className="w-full py-4"
            disabled={!ready}
            loading={createBooking.isPending}
            onClick={submit}
          >
            {ready
              ? `Request ${formatHour(startHour!)} on ${weekdayShort[day!.weekday]}`
              : 'Choose a start time'}
          </Button>
        ) : (
          <Button
            className="w-full py-4"
            disabled={session.isPending}
            onClick={() =>
              navigate(`/account?next=${encodeURIComponent(next)}`)
            }
          >
            Sign in to request
          </Button>
        )}
        <p className="text-body -mt-2 text-center text-[0.78rem]">
          {firstName(provider.name)} accepts or declines first. You confirm
          after that.
        </p>
      </div>
    </section>
  )
}
