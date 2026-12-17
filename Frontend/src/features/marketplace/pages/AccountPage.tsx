import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import type {
  BookingDetails,
  Role,
  Session,
} from '@/features/marketplace/api/types'
import { BookingRow } from '@/features/marketplace/components/account/BookingRow'
import {
  CustomerProfileForm,
  ProviderProfileForm,
} from '@/features/marketplace/components/account/ProfileForms'
import { SignIn } from '@/features/marketplace/components/account/SignIn'
import { SimulatedTag } from '@/features/marketplace/components/Badges'
import {
  PageShell,
  StateMessage,
} from '@/features/marketplace/components/PageShell'
import {
  errorMessage,
  useMyBookings,
  useSession,
  useSignOut,
} from '@/features/marketplace/hooks/queries'
import { hasStarted } from '@/features/marketplace/lib/dates'
import {
  awaitingRole,
  firstName,
  isActiveStatus,
  pluralize,
} from '@/features/marketplace/lib/format'
import {
  providerHref,
  SEARCH_PATH,
} from '@/features/marketplace/lib/searchUrls'
import { Icon } from '@/shared/components/Icon'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { Avatar, Skeleton } from '@/shared/ui/Avatar'
import { Button, ButtonLink } from '@/shared/ui/Button'
import { Subheading } from '@/shared/ui/Subheading'
import { toast } from '@/shared/ui/toast'

/** Only same-site paths are allowed as post-sign-in destinations (no open redirects). */
function safeNext(value: string | null): string | null {
  return value && value.startsWith('/') && !value.startsWith('//')
    ? value
    : null
}

export function AccountPage() {
  const session = useSession()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  useDocumentTitle(session.data ? 'My account' : 'Sign in')

  if (session.isPending) {
    return (
      <PageShell>
        <div className="grid gap-4 pt-14">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-16 w-1/2" />
          <Skeleton className="rounded-card mt-6 h-72 w-full" />
        </div>
      </PageShell>
    )
  }

  // Signing in while a "next" is pending (e.g. switching persona from a booking) returns there.
  if (!session.data || next) {
    return (
      <PageShell>
        {session.data && next && (
          <p className="rounded-btn bg-ochre-soft mt-6 p-3 text-[0.88rem]">
            Signed in as {session.data.name}. Choose another account to
            continue, or{' '}
            <Link className="underline underline-offset-4" to={next}>
              go back
            </Link>
            .
          </p>
        )}
        <SignIn
          onSignedIn={(name) => {
            toast.success(`Signed in as ${name}`)
            navigate(next ?? '/account', { replace: true })
          }}
        />
      </PageShell>
    )
  }

  return <Dashboard session={session.data} />
}

type Group = { title: string; hint: string; items: BookingDetails[] }

function groupBookings(bookings: BookingDetails[], viewer: Role): Group[] {
  const attention = bookings.filter(
    (b) =>
      awaitingRole(b.status) === viewer &&
      !(b.status === 'confirmed' && !hasStarted(b.date, b.startHour)),
  )
  const reviewDue =
    viewer === 'customer'
      ? bookings.filter((b) => b.status === 'completed' && !b.review)
      : []
  const needs = new Set([...attention, ...reviewDue])
  const upcoming = bookings.filter(
    (b) => isActiveStatus(b.status) && !needs.has(b),
  )
  const past = bookings
    .filter((b) => !isActiveStatus(b.status) && !needs.has(b))
    .sort((a, b) => b.date.localeCompare(a.date))

  return [
    {
      title: 'Needs your attention',
      hint:
        viewer === 'provider'
          ? 'Requests to answer and visits to close out'
          : 'Bookings to confirm and visits to review',
      items: [...needs],
    },
    {
      title: 'Upcoming',
      hint: 'Requested, accepted and confirmed visits',
      items: upcoming,
    },
    { title: 'Past', hint: 'Completed, declined and cancelled', items: past },
  ]
}

function Dashboard({ session }: { session: Session }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'profile' ? 'profile' : 'bookings'
  const bookings = useMyBookings()
  const signOut = useSignOut()
  const groups = useMemo(
    () => (bookings.data ? groupBookings(bookings.data, session.role) : []),
    [bookings.data, session.role],
  )
  const isProvider = session.role === 'provider'

  const stats = bookings.data
    ? [
        { label: 'Needs attention', value: groups[0]?.items.length ?? 0 },
        {
          label: 'Upcoming',
          value: bookings.data.filter((b) => isActiveStatus(b.status)).length,
        },
        {
          label: 'Completed',
          value: bookings.data.filter((b) => b.status === 'completed').length,
        },
      ]
    : null

  return (
    <PageShell>
      <header className="flex flex-wrap items-end justify-between gap-6 pt-8 lg:pt-14">
        <div className="flex items-center gap-4 sm:gap-5">
          <Avatar name={session.name} photo={session.photo} size="lg" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Subheading className="text-body">
                {isProvider ? 'Caregiver account' : 'Family account'}
              </Subheading>
              <SimulatedTag>Demo account</SimulatedTag>
            </div>
            <h1 className="mt-2 text-[clamp(2.2rem,5vw,4rem)]">
              Hi, {firstName(session.name)}
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {isProvider ? (
            <ButtonLink to={providerHref(session.userId)} variant="outline">
              View public profile
            </ButtonLink>
          ) : (
            <ButtonLink to={SEARCH_PATH}>Find care</ButtonLink>
          )}
          <Button
            loading={signOut.isPending}
            onClick={() =>
              signOut.mutate(undefined, {
                onSuccess: () => {
                  toast.info('Signed out')
                  navigate('/account', { replace: true })
                },
              })
            }
            variant="outline"
          >
            Sign out
          </Button>
        </div>
      </header>

      {stats && (
        <dl className="border-stroke bg-stroke rounded-btn mt-10 grid grid-cols-3 gap-px overflow-hidden border">
          {stats.map((stat) => (
            <div
              className="bg-cream px-4 py-4 sm:px-6 sm:py-5"
              key={stat.label}
            >
              <dt className="text-body font-mono text-[0.6rem] tracking-[0.08em] uppercase sm:text-[0.65rem]">
                {stat.label}
              </dt>
              <dd className="mt-1.5 text-[clamp(1.6rem,3vw,2.4rem)] leading-none">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div
        aria-label="Account sections"
        className="border-stroke mt-10 flex gap-6 border-b"
        role="tablist"
      >
        {(['bookings', 'profile'] as const).map((key) => (
          <button
            aria-selected={tab === key}
            className={`relative -mb-px pb-3 text-[1rem] transition-colors ${tab === key ? 'text-heading' : 'text-body hover:text-heading'}`}
            key={key}
            onClick={() =>
              setParams(key === 'profile' ? { tab: 'profile' } : {}, {
                replace: true,
                preventScrollReset: true,
              })
            }
            role="tab"
            type="button"
          >
            {key === 'bookings'
              ? 'Bookings'
              : isProvider
                ? 'Profile & schedule'
                : 'Profile'}
            {tab === key && (
              <span className="bg-heading absolute inset-x-0 bottom-0 h-0.5" />
            )}
          </button>
        ))}
      </div>

      <div className="mt-8" role="tabpanel">
        {tab === 'profile' ? (
          isProvider ? (
            <ProviderProfileForm providerId={session.userId} />
          ) : (
            <CustomerProfileForm />
          )
        ) : bookings.isPending ? (
          <div className="grid gap-2">
            {[0, 1, 2].map((index) => (
              <Skeleton className="rounded-card h-20 w-full" key={index} />
            ))}
          </div>
        ) : bookings.isError ? (
          <StateMessage
            actions={
              <Button onClick={() => bookings.refetch()}>Try again</Button>
            }
            icon={<Icon name="alert" />}
            title="We couldn’t load your bookings"
          >
            {errorMessage(bookings.error)}
          </StateMessage>
        ) : bookings.data.length === 0 ? (
          <StateMessage
            actions={
              isProvider ? (
                <ButtonLink to={providerHref(session.userId)}>
                  View your profile
                </ButtonLink>
              ) : (
                <ButtonLink to={SEARCH_PATH}>Find a caregiver</ButtonLink>
              )
            }
            icon={<Icon name="calendar" />}
            title="No bookings yet"
          >
            {isProvider
              ? 'Requests from families will show up here.'
              : 'Find a caregiver you like and request a time. It takes about a minute.'}
          </StateMessage>
        ) : (
          <div className="grid gap-10">
            {groups
              .filter((group) => group.items.length > 0)
              .map((group) => (
                <section key={group.title}>
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-[1.35rem]">
                      {group.title}{' '}
                      <span className="text-body font-mono text-[0.8rem]">
                        {group.items.length}
                      </span>
                    </h2>
                    <p className="text-body text-[0.82rem]">{group.hint}</p>
                  </div>
                  <ul className="grid gap-2">
                    {group.items.map((booking) => (
                      <BookingRow
                        booking={booking}
                        key={booking.id}
                        viewer={session.role}
                      />
                    ))}
                  </ul>
                </section>
              ))}
            <p className="text-body text-[0.82rem]">
              {pluralize(bookings.data.length, 'booking')} · Stored in this
              browser’s demo data.
            </p>
          </div>
        )}
      </div>
    </PageShell>
  )
}
