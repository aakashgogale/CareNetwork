import type { ServiceSlug } from '@/features/marketplace/api/types'
import { SimulatedTag } from '@/features/marketplace/components/Badges'
import {
  ProviderCard,
  ProviderCardSkeleton,
} from '@/features/marketplace/components/ProviderCard'
import { useFeaturedProviders } from '@/features/marketplace/hooks/queries'
import { getService } from '@/features/marketplace/lib/catalog'
import { searchHref } from '@/features/marketplace/lib/searchUrls'
import { ArrowLink } from '@/shared/ui/Button'
import { Subheading } from '@/shared/ui/Subheading'

/** Top-rated caregivers for one service, for embedding in content pages. */
export function FeaturedCaregivers({ service }: { service: ServiceSlug }) {
  const featured = useFeaturedProviders(service, 4)
  const info = getService(service)

  if (featured.isError || (featured.data && featured.data.length === 0))
    return null

  return (
    <section className="gl bg-cream py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Subheading className="text-body">Top rated near you</Subheading>
              <SimulatedTag>Demo data</SimulatedTag>
            </div>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3.2rem)]">
              {info.shortTitle} caregivers families love
            </h2>
          </div>
          <ArrowLink to={searchHref({ service })}>
            See all {info.shortTitle.toLowerCase()} caregivers
          </ArrowLink>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          {featured.data
            ? featured.data.map((provider) => (
                <li key={provider.id}>
                  <ProviderCard provider={provider} service={service} />
                </li>
              ))
            : [0, 1, 2, 3].map((index) => (
                <li key={index}>
                  <ProviderCardSkeleton />
                </li>
              ))}
        </ul>
      </div>
    </section>
  )
}
