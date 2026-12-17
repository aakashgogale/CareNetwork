import { Link } from 'react-router-dom'

import type {
  ProviderSummary,
  ServiceSlug,
} from '@/features/marketplace/api/types'
import { VerifiedBadge } from '@/features/marketplace/components/Badges'
import { availableWeekdays } from '@/features/marketplace/lib/availability'
import { getService } from '@/features/marketplace/lib/catalog'
import {
  formatMoney,
  formatRating,
  pluralize,
} from '@/features/marketplace/lib/format'
import { providerHref } from '@/features/marketplace/lib/searchUrls'
import { Icon } from '@/shared/components/Icon'
import { ArrowGlyph } from '@/shared/ui/Button'
import { Skeleton } from '@/shared/ui/Avatar'
import { Subheading } from '@/shared/ui/Subheading'
import { toneClasses } from '@/shared/ui/tones'

type ProviderCardProps = {
  provider: ProviderSummary
  /** Highlights this service's rate and tag when results are filtered by it. */
  service?: ServiceSlug
}

export function ProviderCard({ provider, service }: ProviderCardProps) {
  const days = availableWeekdays(provider.availability)
  const offerings = [...provider.services].sort(
    (a, b) => Number(b.service === service) - Number(a.service === service),
  )

  return (
    <Link
      className="group rounded-card border-stroke ease-out-expo flex h-full flex-col overflow-hidden border bg-white transition-[box-shadow,translate,border-color] duration-500 hover:-translate-y-1 hover:border-[#c8c8c8] hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.35)] motion-reduce:hover:translate-y-0"
      to={providerHref(provider.id)}
    >
      <div className="bg-sand relative aspect-[4/3] overflow-hidden">
        <img
          alt=""
          className="ease-out-expo h-full w-full object-cover object-[50%_28%] transition-transform duration-1000 group-hover:scale-[1.04]"
          loading="lazy"
          src={provider.photo}
        />
        <span className="rounded-btn absolute top-3 left-3 inline-flex items-center gap-1.5 bg-white/92 px-2 py-1 text-[0.8rem] backdrop-blur">
          <Icon
            className="text-ochre"
            fill="currentColor"
            name="star"
            size={13}
          />
          {provider.reviewCount ? formatRating(provider.rating) : 'New'}
          <span className="text-body/80">
            ({provider.reviewCount}
            <span className="sr-only"> reviews</span>)
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-1.5 text-[1.2rem] tracking-tight">
              {provider.name}
              {provider.backgroundChecked && <VerifiedBadge compact />}
            </h3>
            <p className="text-body mt-1 truncate text-[0.9rem]">
              {provider.headline}
            </p>
          </div>
          <p className="shrink-0 text-right">
            <span className="text-heading block text-[1.1rem] leading-none">
              {formatMoney(provider.fromRate)}
            </span>
            <Subheading className="text-body/80">per hour</Subheading>
          </p>
        </div>

        <p className="text-body mt-3 flex items-center gap-1.5 text-[0.85rem]">
          {provider.city}, {provider.state} ·{' '}
          {pluralize(provider.yearsExperience, 'yr')} experience
        </p>

        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Services">
          {offerings.map((offering) => {
            const info = getService(offering.service)
            return (
              <li
                className={`rounded-btn px-2 py-1 text-[0.75rem] ${toneClasses[info.tone].soft} text-heading`}
                key={offering.service}
              >
                {info.shortTitle}
              </li>
            )
          })}
        </ul>

        <div className="border-stroke mt-auto flex items-center justify-between gap-3 border-t pt-3.5 text-[0.8rem]">
          <span className="text-body min-w-0 truncate">
            {days.length
              ? `Available ${days.length >= 6 ? 'most days' : days.join(', ')}`
              : 'Schedule on request'}
          </span>
          <span className="text-heading inline-flex shrink-0 items-center gap-1.5">
            <ArrowGlyph />
            View profile
          </span>
        </div>
      </div>
    </Link>
  )
}

export function ProviderCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-card border-stroke overflow-hidden border bg-white"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="grid gap-3 p-5">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-3 h-4 w-full" />
      </div>
    </div>
  )
}
