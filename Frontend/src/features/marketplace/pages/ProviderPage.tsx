import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { isApiError } from '@/features/marketplace/api'
import {
  SimulatedTag,
  VerifiedBadge,
} from '@/features/marketplace/components/Badges'
import {
  PageShell,
  StateMessage,
} from '@/features/marketplace/components/PageShell'
import { BookingCard } from '@/features/marketplace/components/provider/BookingCard'
import {
  RatingSummary,
  ReviewList,
  ReviewsSkeleton,
} from '@/features/marketplace/components/provider/Reviews'
import { WeeklySchedule } from '@/features/marketplace/components/provider/WeeklySchedule'
import {
  errorMessage,
  useProvider,
  useReviews,
} from '@/features/marketplace/hooks/queries'
import { getService } from '@/features/marketplace/lib/catalog'
import { formatMonthYear, parseDateKey } from '@/features/marketplace/lib/dates'
import {
  firstName,
  formatMoney,
  formatRating,
  pluralize,
} from '@/features/marketplace/lib/format'
import { searchHref, SEARCH_PATH } from '@/features/marketplace/lib/searchUrls'
import { Icon, type IconName } from '@/shared/components/Icon'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { scrollToTarget } from '@/shared/scroll/smoothScroll'
import { Skeleton } from '@/shared/ui/Avatar'
import { ArrowGlyph, Button, ButtonLink } from '@/shared/ui/Button'
import { RatingStars } from '@/shared/ui/RatingStars'
import { Subheading } from '@/shared/ui/Subheading'
import { toneClasses } from '@/shared/ui/tones'

const verificationIcons: Record<string, IconName> = {
  background: 'shield',
  identity: 'id',
  cpr: 'heart',
  references: 'message',
}

const verifiedDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

function Section({
  title,
  children,
  aside,
}: {
  title: string
  children: ReactNode
  aside?: ReactNode
}) {
  return (
    <section className="border-stroke border-t py-9 lg:py-11">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-[clamp(1.5rem,2.4vw,2rem)]">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function ProviderPage() {
  const { providerId = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const provider = useProvider(providerId)
  const reviews = useReviews(providerId)
  useDocumentTitle(
    provider.data
      ? `${provider.data.name}, ${provider.data.headline}`
      : 'Caregiver',
  )

  // Arriving at #book (e.g. back from sign-in) glides to the booking form once it exists.
  const ready = Boolean(provider.data)
  useEffect(() => {
    if (!ready || location.hash !== '#book') return
    const timer = window.setTimeout(() => {
      const target = document.getElementById('book')
      if (target) scrollToTarget(target)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [ready, location.hash])

  // The mobile sticky "Request" bar needs the demo pill to sit above it.
  useEffect(() => {
    document.documentElement.dataset.stickyCta = 'true'
    return () => {
      delete document.documentElement.dataset.stickyCta
    }
  }, [])

  const goBack = () =>
    location.key !== 'default' ? navigate(-1) : navigate(SEARCH_PATH)

  if (provider.isError) {
    const missing =
      isApiError(provider.error) && provider.error.code === 'NOT_FOUND'
    return (
      <PageShell>
        <StateMessage
          actions={<ButtonLink to={SEARCH_PATH}>Browse caregivers</ButtonLink>}
          icon={<Icon name={missing ? 'search' : 'alert'} />}
          title={
            missing
              ? 'This caregiver isn’t available'
              : 'We couldn’t load this profile'
          }
        >
          {missing
            ? 'The profile may have been removed. Plenty of other trusted caregivers are nearby.'
            : errorMessage(provider.error)}
        </StateMessage>
      </PageShell>
    )
  }

  const data = provider.data
  const first = data ? firstName(data.name) : ''

  return (
    <PageShell className="max-lg:pb-36">
      <div className="flex items-center justify-between gap-3 pt-6 lg:pt-10">
        <button
          className="group text-body hover:text-heading inline-flex items-center gap-2 py-2 text-[0.9rem] transition-colors"
          onClick={goBack}
          type="button"
        >
          <Icon
            className="ease-out-expo transition-transform duration-500 group-hover:-translate-x-1"
            name="chevronLeft"
            size={16}
          />
          Back to results
        </button>
        <SimulatedTag>Demo profile</SimulatedTag>
      </div>

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-w-0">
          {/* Header */}
          <div className="grid gap-6 pb-9 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8 lg:pb-11">
            {data ? (
              <img
                alt={`${data.name}, ${data.headline}`}
                className="rounded-card bg-sand aspect-[4/5] w-full max-w-72 object-cover object-[50%_25%] sm:max-w-none"
                src={data.photo}
              />
            ) : (
              <Skeleton className="rounded-card aspect-[4/5] w-full max-w-72 sm:max-w-none" />
            )}
            <div className="min-w-0">
              {data ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    {data.verifications.some(
                      (v) => v.kind === 'background',
                    ) && <VerifiedBadge />}
                    <Subheading className="text-body">
                      Member since {formatMonthYear(data.joinedAt)}
                    </Subheading>
                  </div>
                  <h1 className="mt-4 text-[clamp(2.4rem,5vw,4rem)]">
                    {data.name}
                  </h1>
                  <p className="text-body mt-2 text-[1.1rem]">
                    {data.headline}
                  </p>
                  <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.92rem]">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name="pin" size={15} />
                      {data.city}, {data.state}
                    </span>
                    <a
                      className="inline-flex items-center gap-1.5 hover:underline"
                      href="#reviews"
                    >
                      <RatingStars rating={data.rating} size={14} />
                      {formatRating(data.rating)} ·{' '}
                      {pluralize(data.reviewCount, 'review')}
                    </a>
                  </p>
                  <dl className="rounded-btn border-stroke bg-stroke mt-7 grid grid-cols-2 gap-px overflow-hidden border sm:grid-cols-4">
                    {[
                      ['Experience', pluralize(data.yearsExperience, 'year')],
                      ['Repeat families', String(data.repeatFamilies)],
                      [
                        'Responds in',
                        `~${pluralize(data.responseHours, 'hr')}`,
                      ],
                      [
                        'From',
                        `${formatMoney(Math.min(...data.services.map((s) => s.rate)))}/hr`,
                      ],
                    ].map(([label, value]) => (
                      <div className="bg-cream px-3 py-3" key={label}>
                        <dt className="text-body font-mono text-[0.6rem] tracking-[0.08em] uppercase">
                          {label}
                        </dt>
                        <dd className="mt-1 text-[1.05rem]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <div className="grid gap-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-14 w-2/3" />
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="mt-4 h-20 w-full" />
                </div>
              )}
            </div>
          </div>

          {data && (
            <>
              <Section title={`About ${first}`}>
                <p className="text-body max-w-2xl text-[1.02rem] leading-relaxed">
                  {data.bio}
                </p>
                <p className="mt-5 text-[0.9rem]">
                  <span className="text-body">Speaks</span>{' '}
                  {data.languages.join(', ')}
                </p>
              </Section>

              <Section title="Services & rates">
                <ul className="grid gap-3">
                  {data.services.map((offering) => {
                    const info = getService(offering.service)
                    return (
                      <li
                        className="rounded-card border-stroke flex flex-wrap items-start gap-4 border bg-white p-4 sm:flex-nowrap sm:p-5"
                        key={offering.service}
                      >
                        <span
                          className={`rounded-btn grid h-11 w-11 shrink-0 place-items-center ${toneClasses[info.tone].soft}`}
                        >
                          <Icon name={info.icon} size={20} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="text-[1.15rem]">{info.title}</h3>
                            <p className="shrink-0 text-[1.05rem]">
                              {formatMoney(offering.rate)}
                              <span className="text-body text-[0.8rem]">
                                /hr
                              </span>
                            </p>
                          </div>
                          <ul className="mt-2.5 flex flex-wrap gap-1.5">
                            {offering.skills.map((skill) => (
                              <li
                                className="rounded-btn bg-cream-dark text-body px-2 py-1 text-[0.78rem]"
                                key={skill}
                              >
                                {skill}
                              </li>
                            ))}
                          </ul>
                          <Link
                            className="group text-body hover:text-heading mt-3 inline-flex items-center gap-1.5 text-[0.82rem]"
                            to={searchHref({
                              service: offering.service,
                              location: data.city,
                            })}
                          >
                            <ArrowGlyph />
                            More {info.shortTitle.toLowerCase()} in {data.city}
                          </Link>
                        </div>
                      </li>
                    )
                  })}
                </ul>
                <p className="text-body mt-4 text-[0.8rem]">
                  Rates follow CareNetwork’s local rate guide for each service.
                </p>
              </Section>

              <Section title="Availability">
                <WeeklySchedule availability={data.availability} />
                <p className="text-body mt-3 text-[0.82rem]">
                  Exact open times for the next two weeks are in the booking
                  form.
                </p>
              </Section>

              <Section title="Safety & verification">
                <ul className="grid gap-3 sm:grid-cols-2">
                  {data.verifications.map((check) => (
                    <li
                      className="rounded-card border-stroke flex items-start gap-3 border bg-white p-4"
                      key={check.kind}
                    >
                      <span className="rounded-btn bg-sage-soft text-sage grid h-9 w-9 shrink-0 place-items-center">
                        <Icon
                          name={verificationIcons[check.kind] ?? 'check'}
                          size={17}
                        />
                      </span>
                      <span>
                        <span className="block text-[0.92rem]">
                          {check.label}
                        </span>
                        <span className="text-body block text-[0.8rem]">
                          Completed{' '}
                          {verifiedDate.format(parseDateKey(check.verifiedAt))}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-body mt-4 flex flex-wrap items-center gap-2 text-[0.8rem]">
                  <SimulatedTag>Sample badges</SimulatedTag>
                  In production, badges come from the screening provider’s
                  verified results.
                </p>
              </Section>

              <section
                className="border-stroke scroll-mt-24 border-t py-9 lg:py-11"
                id="reviews"
              >
                <h2 className="mb-8 text-[clamp(1.5rem,2.4vw,2rem)]">
                  Reviews
                </h2>
                {reviews.data ? (
                  <>
                    <RatingSummary
                      rating={data.rating}
                      reviews={reviews.data}
                    />
                    <div className="mt-10">
                      <ReviewList reviews={reviews.data} />
                    </div>
                  </>
                ) : (
                  <ReviewsSkeleton />
                )}
              </section>
            </>
          )}
        </div>

        <aside className="min-w-0">
          <div className="lg:sticky lg:top-24">
            {data ? (
              <BookingCard provider={data} />
            ) : (
              <Skeleton className="rounded-card h-[36rem] w-full" />
            )}
          </div>
        </aside>
      </div>

      {/* Portaled so the route transition's transform can't turn it into a non-fixed element. */}
      {data &&
        createPortal(
          <div className="gl border-stroke fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
            <div className="min-w-0">
              <p className="truncate text-[0.95rem]">{data.name}</p>
              <p className="text-body text-[0.8rem]">
                From{' '}
                {formatMoney(Math.min(...data.services.map((s) => s.rate)))}
                /hr · ★ {formatRating(data.rating)}
              </p>
            </div>
            <Button
              className="shrink-0"
              onClick={() => {
                const target = document.getElementById('book')
                if (target) scrollToTarget(target)
              }}
            >
              Request booking
            </Button>
          </div>,
          document.body,
        )}
    </PageShell>
  )
}
