import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'

import type { SearchSort, ServiceSlug } from '@/features/marketplace/api/types'
import { SimulatedTag } from '@/features/marketplace/components/Badges'
import {
  PageShell,
  StateMessage,
} from '@/features/marketplace/components/PageShell'
import {
  ProviderCard,
  ProviderCardSkeleton,
} from '@/features/marketplace/components/ProviderCard'
import { FilterPanel } from '@/features/marketplace/components/search/FilterPanel'
import { SearchCombobox } from '@/features/marketplace/components/search/SearchCombobox'
import { errorMessage, useSearch } from '@/features/marketplace/hooks/queries'
import { useSearchFilters } from '@/features/marketplace/hooks/useSearchFilters'
import { timeOfDayLabels } from '@/features/marketplace/lib/availability'
import {
  getService,
  popularSearches,
  stateNames,
  serviceSlugs,
} from '@/features/marketplace/lib/catalog'
import { weekdayNames } from '@/features/marketplace/lib/dates'
import { pluralize } from '@/features/marketplace/lib/format'
import { defaultResultLimit } from '@/features/marketplace/lib/search'
import {
  countRefinements,
  serializeFilters,
  type SearchFilters,
} from '@/features/marketplace/lib/searchUrls'
import { Icon } from '@/shared/components/Icon'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { lockScroll } from '@/shared/scroll/smoothScroll'
import { Button } from '@/shared/ui/Button'
import { inputClasses, SelectChevron } from '@/shared/ui/Field'
import { easeOutExpo } from '@/shared/ui/motionUtils'
import { Subheading } from '@/shared/ui/Subheading'

const sortLabels: Record<SearchSort, string> = {
  recommended: 'Recommended',
  rating: 'Highest rated',
  reviews: 'Most reviewed',
  'price-low': 'Price: low to high',
  'price-high': 'Price: high to low',
}

/** Removable chips describing every active filter. */
function activeChips(
  filters: SearchFilters,
): { key: keyof SearchFilters; label: string }[] {
  const chips: { key: keyof SearchFilters; label: string }[] = []
  if (filters.q) chips.push({ key: 'q', label: `“${filters.q}”` })
  if (filters.location) chips.push({ key: 'location', label: filters.location })
  if (filters.maxRate)
    chips.push({ key: 'maxRate', label: `Up to $${filters.maxRate}/hr` })
  if (filters.minRating)
    chips.push({
      key: 'minRating',
      label: `★ ${filters.minRating.toFixed(1)}+`,
    })
  if (filters.day !== undefined)
    chips.push({ key: 'day', label: weekdayNames[filters.day] })
  if (filters.time)
    chips.push({ key: 'time', label: timeOfDayLabels[filters.time] })
  if (filters.verified)
    chips.push({ key: 'verified', label: 'Background checked' })
  return chips
}

function headingFor(filters: SearchFilters) {
  const what = filters.service
    ? getService(filters.service).title
    : 'Trusted care'
  const location = filters.location
  const place =
    location && location in stateNames
      ? stateNames[location as keyof typeof stateNames]
      : location
  const where = place ? ` in ${place}` : ' near you'
  return `${what}${where}`
}

export function SearchPage() {
  const { filters, update, reset } = useSearchFilters()
  const filterKey = serializeFilters(filters).toString()
  const [paging, setPaging] = useState({
    key: filterKey,
    limit: defaultResultLimit,
  })
  const limit = paging.key === filterKey ? paging.limit : defaultResultLimit
  const [drawerOpen, setDrawerOpen] = useState(false)

  const search = useSearch({ ...filters, limit })
  const result = search.data
  const refinements = countRefinements(filters)
  const chips = activeChips(filters)
  const heading = headingFor(filters)
  useDocumentTitle(heading)

  const tab = (
    service: ServiceSlug | undefined,
    label: ReactNode,
    count: number | undefined,
  ) => (
    <button
      aria-pressed={filters.service === service}
      className={`rounded-btn ease-out-expo inline-flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-[0.9rem] transition-[background-color,color] duration-300 ${
        filters.service === service
          ? 'bg-charcoal text-white'
          : 'text-heading hover:bg-white'
      }`}
      key={service ?? 'all'}
      onClick={() => update({ service })}
      type="button"
    >
      {label}
      {count !== undefined && (
        <span
          className={`font-mono text-[0.7rem] ${filters.service === service ? 'text-white/60' : 'text-body/70'}`}
        >
          {count}
        </span>
      )}
    </button>
  )

  return (
    <PageShell>
      <header className="pt-8 pb-6 lg:pt-14 lg:pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <Subheading className="text-body">Find care</Subheading>
          <SimulatedTag>Demo data</SimulatedTag>
        </div>
        <h1 className="mt-4 text-[clamp(2.2rem,5.4vw,4.4rem)]">{heading}</h1>
        <SearchCombobox
          className="mt-6 max-w-2xl"
          defaultValue={filters.q ?? ''}
          key={filters.q ?? ''}
          onSubmitQuery={(q) => update({ q: q || undefined }, { push: true })}
        />
      </header>

      <nav
        aria-label="Care types"
        className="no-scrollbar border-stroke -mx-4 flex gap-1 overflow-x-auto border-y px-4 py-2 sm:mx-0 sm:px-0"
      >
        {tab(undefined, 'All care', result?.totalAllServices)}
        {serviceSlugs.map((slug) => {
          const info = getService(slug)
          return tab(
            slug,
            <>
              <Icon name={info.icon} size={16} />
              {info.shortTitle}
            </>,
            result?.serviceCounts[slug],
          )
        })}
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:gap-14">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-24">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-[1.25rem]">Filters</h2>
              {refinements > 0 && (
                <button
                  className="text-body hover:text-heading text-[0.85rem] underline underline-offset-4"
                  onClick={() =>
                    reset({ q: filters.q, service: filters.service })
                  }
                  type="button"
                >
                  Clear all
                </button>
              )}
            </div>
            <FilterPanel filters={filters} update={update} />
          </div>
        </aside>

        <section aria-labelledby="results-heading" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p
              aria-live="polite"
              className="text-heading text-[1.05rem]"
              id="results-heading"
            >
              {result ? pluralize(result.total, 'caregiver') : 'Searching…'}
              {filters.q && result && (
                <span className="text-body"> for “{filters.q}”</span>
              )}
            </p>
            <div className="flex items-center gap-2">
              <button
                className="rounded-btn border-stroke inline-flex items-center gap-2 border bg-white px-3.5 py-2.5 text-[0.9rem] lg:hidden"
                onClick={() => setDrawerOpen(true)}
                type="button"
              >
                <Icon name="menu" size={16} />
                Filters
                {refinements > 0 && (
                  <span className="bg-charcoal grid h-5 min-w-5 place-items-center rounded-full px-1 font-mono text-[0.65rem] text-white">
                    {refinements}
                  </span>
                )}
              </button>
              <label className="relative">
                <span className="sr-only">Sort by</span>
                <select
                  className={`${inputClasses} appearance-none py-2.5 pr-9 text-[0.9rem]`}
                  onChange={(event) =>
                    update({ sort: event.target.value as SearchSort })
                  }
                  value={filters.sort ?? 'recommended'}
                >
                  {Object.entries(sortLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </label>
            </div>
          </div>

          {chips.length > 0 && (
            <ul
              aria-label="Active filters"
              className="mt-4 flex flex-wrap gap-1.5"
            >
              {chips.map((chip) => (
                <li key={chip.key}>
                  <button
                    aria-label={`Remove filter ${chip.label}`}
                    className="rounded-btn bg-sand hover:bg-cream-dark text-heading inline-flex items-center gap-1.5 py-1.5 pr-2 pl-3 text-[0.82rem] transition-colors"
                    onClick={() => update({ [chip.key]: undefined })}
                    type="button"
                  >
                    {chip.label}
                    <Icon name="close" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            {search.isPending ? (
              <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <li key={index}>
                    <ProviderCardSkeleton />
                  </li>
                ))}
              </ul>
            ) : search.isError ? (
              <StateMessage
                actions={
                  <Button onClick={() => search.refetch()}>Try again</Button>
                }
                icon={<Icon name="alert" />}
                title="We couldn’t load caregivers"
              >
                {errorMessage(search.error)}
              </StateMessage>
            ) : result && result.total === 0 ? (
              <StateMessage
                actions={
                  <>
                    {(refinements > 0 || filters.q) && (
                      <Button
                        onClick={() => reset({ service: filters.service })}
                      >
                        Clear filters
                      </Button>
                    )}
                    {filters.service && (
                      <Button
                        onClick={() => update({ service: undefined })}
                        variant="outline"
                      >
                        Search all care types
                      </Button>
                    )}
                  </>
                }
                icon={<Icon name="search" />}
                title="No caregivers match yet"
              >
                <p>
                  Try a nearby city, a wider price range or fewer days. Popular
                  right now:
                </p>
                <p className="mt-3 flex flex-wrap justify-center gap-1.5">
                  {popularSearches.slice(0, 4).map((item) => (
                    <button
                      className="rounded-btn border-stroke hover:border-heading border bg-white px-2.5 py-1.5 text-[0.82rem] transition-colors"
                      key={item.label}
                      onClick={() => reset({ service: item.service })}
                      type="button"
                    >
                      {item.label}
                    </button>
                  ))}
                </p>
              </StateMessage>
            ) : result ? (
              <>
                <ul
                  className={`grid gap-4 transition-opacity duration-300 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 ${search.isPlaceholderData ? 'opacity-55' : ''}`}
                >
                  {result.providers.map((provider, index) => (
                    <motion.li
                      animate={{ opacity: 1, y: 0 }}
                      initial={{ opacity: 0, y: 16 }}
                      key={provider.id}
                      transition={{
                        duration: 0.6,
                        delay: (index % defaultResultLimit) * 0.04,
                        ease: easeOutExpo,
                      }}
                    >
                      <ProviderCard
                        provider={provider}
                        service={filters.service}
                      />
                    </motion.li>
                  ))}
                </ul>
                {result.providers.length < result.total && (
                  <div className="mt-10 flex flex-col items-center gap-2">
                    <Button
                      loading={search.isFetching && search.isPlaceholderData}
                      onClick={() =>
                        setPaging({
                          key: filterKey,
                          limit: limit + defaultResultLimit,
                        })
                      }
                      variant="outline"
                    >
                      Show more caregivers
                    </Button>
                    <Subheading className="text-body/70">
                      Showing {result.providers.length} of {result.total}
                    </Subheading>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </section>
      </div>

      <FilterDrawer
        onClose={() => setDrawerOpen(false)}
        onReset={() => reset({ q: filters.q, service: filters.service })}
        open={drawerOpen}
        total={result?.total}
      >
        <FilterPanel filters={filters} update={update} />
      </FilterDrawer>
    </PageShell>
  )
}

/** Mobile & tablet: filters slide up in a sheet; results update live behind it. */
function FilterDrawer({
  open,
  onClose,
  onReset,
  total,
  children,
}: {
  open: boolean
  onClose: () => void
  onReset: () => void
  total: number | undefined
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[60] bg-black/40 lg:hidden"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onClick={(event) => event.target === event.currentTarget && onClose()}
        >
          <motion.div
            animate={{ y: 0 }}
            aria-label="Filters"
            aria-modal="true"
            className="bg-cream absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-[0.9rem] shadow-2xl"
            exit={{ y: '100%' }}
            initial={{ y: '100%' }}
            role="dialog"
            transition={{ duration: 0.5, ease: easeOutExpo }}
          >
            <div className="border-stroke flex items-center justify-between border-b px-4 py-3">
              <h2 className="text-[1.25rem]">Filters</h2>
              <button
                aria-label="Close filters"
                autoFocus
                className="rounded-btn grid h-10 w-10 place-items-center hover:bg-white"
                onClick={onClose}
                type="button"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <div
              className="flex-1 overflow-y-auto overscroll-contain px-4 py-6"
              data-lenis-prevent
            >
              {children}
            </div>
            <div className="border-stroke grid grid-cols-[auto_1fr] gap-2 border-t bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <Button onClick={onReset} variant="outline">
                Clear
              </Button>
              <Button onClick={onClose}>
                {total === undefined
                  ? 'Show results'
                  : `Show ${pluralize(total, 'caregiver')}`}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
