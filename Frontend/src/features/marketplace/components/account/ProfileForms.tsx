import { useState, type FormEvent } from 'react'

import type {
  Customer,
  Provider,
  ServiceSlug,
  TimeOfDay,
  Weekday,
  WeeklyAvailability,
} from '@/features/marketplace/api/types'
import {
  errorMessage,
  useCustomerProfile,
  useProvider,
  useUpdateCustomerProfile,
  useUpdateProviderProfile,
} from '@/features/marketplace/hooks/queries'
import {
  dayparts,
  fromDayparts,
  timeOfDayLabels,
} from '@/features/marketplace/lib/availability'
import {
  getService,
  pilotCities,
  rateBands,
  serviceSlugs,
} from '@/features/marketplace/lib/catalog'
import {
  weekOrder,
  weekdayNames,
  weekdayShort,
} from '@/features/marketplace/lib/dates'
import { Icon } from '@/shared/components/Icon'
import { Skeleton } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import {
  ChoiceChip,
  Field,
  inputClasses,
  SelectChevron,
} from '@/shared/ui/Field'
import { toast } from '@/shared/ui/toast'

const card = 'rounded-card border-stroke border bg-white p-5 sm:p-7'

function FormSkeleton() {
  return (
    <div className={`${card} grid gap-4`}>
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  )
}

// ─── Family ──────────────────────────────────────────────────────────────

export function CustomerProfileForm() {
  const profile = useCustomerProfile()
  if (!profile.data) return <FormSkeleton />
  // Keyed so the form re-initialises if the stored profile is replaced (e.g. another tab).
  return <CustomerForm customer={profile.data} key={profile.dataUpdatedAt} />
}

function CustomerForm({ customer }: { customer: Customer }) {
  const update = useUpdateCustomerProfile()
  const [form, setForm] = useState({
    name: customer.name,
    email: customer.email,
    city: customer.city,
    about: customer.about,
    careNeeds: customer.careNeeds,
  })
  const dirty =
    JSON.stringify(form) !==
    JSON.stringify({
      name: customer.name,
      email: customer.email,
      city: customer.city,
      about: customer.about,
      careNeeds: customer.careNeeds,
    })

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    update.mutate(form, {
      onSuccess: () => toast.success('Profile saved.'),
      onError: (error) => toast.error(errorMessage(error)),
    })
  }

  const toggle = (slug: ServiceSlug) =>
    setForm((current) => ({
      ...current,
      careNeeds: current.careNeeds.includes(slug)
        ? current.careNeeds.filter((s) => s !== slug)
        : [...current.careNeeds, slug],
    }))

  return (
    <form className={card} onSubmit={onSubmit}>
      <h2 className="text-[1.5rem]">Family profile</h2>
      <p className="text-body mt-1 text-[0.9rem]">
        Caregivers see your first name, city and what you’re looking for.
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Name">
          {(control) => (
            <input
              {...control}
              className={inputClasses}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              value={form.name}
            />
          )}
        </Field>
        <Field label="Email">
          {(control) => (
            <input
              {...control}
              className={inputClasses}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              type="email"
              value={form.email}
            />
          )}
        </Field>
        <Field label="City">
          {(control) => (
            <div className="relative">
              <select
                {...control}
                className={`${inputClasses} appearance-none pr-9`}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                value={form.city}
              >
                {pilotCities.map((city) => (
                  <option key={city.city} value={city.city}>
                    {city.city}, {city.state}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>
          )}
        </Field>
        <Field
          className="sm:col-span-2"
          hint={`${form.about.length}/600`}
          label="About your family"
        >
          {(control) => (
            <textarea
              {...control}
              className={`${inputClasses} min-h-24`}
              maxLength={600}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
              placeholder="Ages, routines, what matters most to you…"
              value={form.about}
            />
          )}
        </Field>
        <fieldset className="sm:col-span-2">
          <legend className="text-heading mb-2 text-[0.85rem]">
            Care you’re looking for
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {serviceSlugs.map((slug) => (
              <ChoiceChip
                key={slug}
                onClick={() => toggle(slug)}
                selected={form.careNeeds.includes(slug)}
              >
                <Icon name={getService(slug).icon} size={14} />
                {getService(slug).shortTitle}
              </ChoiceChip>
            ))}
          </div>
        </fieldset>
      </div>
      <Button
        className="mt-7"
        disabled={!dirty}
        loading={update.isPending}
        type="submit"
      >
        Save profile
      </Button>
    </form>
  )
}

// ─── Caregiver ───────────────────────────────────────────────────────────

const times: TimeOfDay[] = ['morning', 'afternoon', 'evening']

export function ProviderProfileForm({ providerId }: { providerId: string }) {
  const provider = useProvider(providerId)
  if (!provider.data) return <FormSkeleton />
  return <ProviderForm key={provider.dataUpdatedAt} provider={provider.data} />
}

function ProviderForm({ provider }: { provider: Provider }) {
  const update = useUpdateProviderProfile()
  const [headline, setHeadline] = useState(provider.headline)
  const [bio, setBio] = useState(provider.bio)
  const [rates, setRates] = useState<Partial<Record<ServiceSlug, number>>>(
    Object.fromEntries(provider.services.map((o) => [o.service, o.rate])),
  )
  const [grid, setGrid] = useState(
    () =>
      Object.fromEntries(
        weekOrder.map((day) => [day, dayparts(provider.availability, day)]),
      ) as Record<Weekday, Record<TimeOfDay, boolean>>,
  )
  const [scheduleTouched, setScheduleTouched] = useState(false)

  const rateErrors = provider.services.map((o) => {
    const [min, max] = rateBands[o.service]
    const rate = rates[o.service] ?? 0
    return rate < min || rate > max || !Number.isInteger(rate)
      ? `Between $${min} and $${max}`
      : null
  })

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (rateErrors.some(Boolean)) return
    const availability = scheduleTouched
      ? (Object.fromEntries(
          weekOrder.map((day) => [day, fromDayparts(grid[day])]),
        ) as WeeklyAvailability)
      : undefined
    update.mutate(
      { headline, bio, rates, ...(availability && { availability }) },
      {
        onSuccess: () =>
          toast.success(
            'Profile updated. Families see the changes right away.',
          ),
        onError: (error) => toast.error(errorMessage(error)),
      },
    )
  }

  return (
    <form className="grid gap-6" onSubmit={onSubmit}>
      <section className={card}>
        <h2 className="text-[1.5rem]">Public profile</h2>
        <div className="mt-6 grid gap-5">
          <Field hint={`${headline.length}/80`} label="Headline">
            {(control) => (
              <input
                {...control}
                className={inputClasses}
                maxLength={80}
                onChange={(e) => setHeadline(e.target.value)}
                value={headline}
              />
            )}
          </Field>
          <Field
            hint="At least 40 characters. Say who you care for and how."
            label="About you"
          >
            {(control) => (
              <textarea
                {...control}
                className={`${inputClasses} min-h-36`}
                maxLength={1200}
                onChange={(e) => setBio(e.target.value)}
                value={bio}
              />
            )}
          </Field>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-[1.5rem]">Rates</h2>
        <p className="text-body mt-1 text-[0.9rem]">
          Kept within CareNetwork’s local rate guide so families see fair,
          consistent pricing.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {provider.services.map((offering, index) => {
            const [min, max] = rateBands[offering.service]
            return (
              <Field
                error={rateErrors[index]}
                hint={`Guide: $${min}–$${max}/hr`}
                key={offering.service}
                label={getService(offering.service).title}
              >
                {(control) => (
                  <div className="relative">
                    <span className="text-body pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2">
                      $
                    </span>
                    <input
                      {...control}
                      className={`${inputClasses} pr-12 pl-7`}
                      inputMode="numeric"
                      max={max}
                      min={min}
                      onChange={(e) =>
                        setRates({
                          ...rates,
                          [offering.service]: Number(e.target.value),
                        })
                      }
                      type="number"
                      value={rates[offering.service] ?? ''}
                    />
                    <span className="text-body pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[0.85rem]">
                      /hr
                    </span>
                  </div>
                )}
              </Field>
            )
          })}
        </div>
      </section>

      <section className={card}>
        <h2 className="text-[1.5rem]">Weekly availability</h2>
        <p className="text-body mt-1 text-[0.9rem]">
          Families can only request times inside these blocks.
        </p>
        <div className="no-scrollbar -mx-5 mt-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[30rem] border-separate border-spacing-1 text-[0.8rem]">
            <thead>
              <tr>
                <td />
                {weekOrder.map((day) => (
                  <th
                    className="text-body font-mono text-[0.65rem] font-normal tracking-[0.08em] uppercase"
                    key={day}
                    scope="col"
                  >
                    {weekdayShort[day]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {times.map((time) => (
                <tr key={time}>
                  <th
                    className="text-body pr-2 text-left font-normal"
                    scope="row"
                  >
                    {timeOfDayLabels[time]}
                  </th>
                  {weekOrder.map((day) => {
                    const on = grid[day][time]
                    return (
                      <td key={day}>
                        <button
                          aria-label={`${weekdayNames[day]} ${timeOfDayLabels[time].toLowerCase()}`}
                          aria-pressed={on}
                          className={`rounded-btn grid h-10 w-full place-items-center transition-colors duration-200 ${on ? 'bg-sage text-white' : 'bg-cream-dark text-body/40 hover:bg-sand'}`}
                          onClick={() => {
                            setScheduleTouched(true)
                            setGrid({
                              ...grid,
                              [day]: { ...grid[day], [time]: !on },
                            })
                          }}
                          type="button"
                        >
                          {on ? <Icon name="check" size={15} /> : '–'}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button loading={update.isPending} type="submit">
          Save changes
        </Button>
        <span className="text-body text-[0.82rem]">
          Saved to this browser’s demo data.
        </span>
      </div>
    </form>
  )
}
