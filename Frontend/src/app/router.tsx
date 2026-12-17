import type { ComponentType } from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router-dom'

import { HomePage } from '@/features/home/pages/HomePage'
import { SiteLayout } from '@/shared/components/SiteLayout'

/**
 * Inner pages are split into their own chunks; only the homepage ships in the
 * entry bundle. Each loader is reused by `prefetchPages` below.
 */
const pages = {
  careServices: () => import('@/features/care/pages/CareServicesPage'),
  findCareLanding: () => import('@/features/care/pages/FindCareLandingPage'),
  search: () => import('@/features/marketplace/pages/SearchPage'),
  provider: () => import('@/features/marketplace/pages/ProviderPage'),
  booking: () => import('@/features/marketplace/pages/BookingPage'),
  howItWorks: () => import('@/features/company/pages/HowItWorksPage'),
  about: () => import('@/features/company/pages/AboutPage'),
  resources: () => import('@/features/company/pages/ResourcesPage'),
  contact: () => import('@/features/company/pages/ContactPage'),
  account: () => import('@/features/marketplace/pages/AccountPage'),
  joinCaregivers: () => import('@/features/company/pages/JoinCaregiversPage'),
  notFound: () => import('@/features/company/pages/NotFoundPage'),
}

/** Builds a route `lazy` loader that picks one named page export from a module. */
function page<M>(
  load: () => Promise<M>,
  pick: (module: M) => ComponentType,
): RouteObject['lazy'] {
  return async () => ({ Component: pick(await load()) })
}

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      {
        path: '/care-services',
        lazy: page(pages.careServices, (m) => m.CareServicesPage),
      },
      {
        path: '/care-services/:slug',
        lazy: page(pages.careServices, (m) => m.CareServicesPage),
      },
      {
        path: '/find-care',
        lazy: page(pages.findCareLanding, (m) => m.FindCareLandingPage),
      },
      {
        path: '/find-care/search',
        lazy: page(pages.search, (m) => m.SearchPage),
      },
      {
        path: '/caregivers/:providerId',
        lazy: page(pages.provider, (m) => m.ProviderPage),
      },
      {
        path: '/bookings/:bookingId',
        lazy: page(pages.booking, (m) => m.BookingPage),
      },
      {
        path: '/how-it-works',
        lazy: page(pages.howItWorks, (m) => m.HowItWorksPage),
      },
      { path: '/about', lazy: page(pages.about, (m) => m.AboutPage) },
      {
        path: '/resources',
        lazy: page(pages.resources, (m) => m.ResourcesPage),
      },
      {
        path: '/resources/:slug',
        lazy: page(pages.resources, (m) => m.ResourcesPage),
      },
      { path: '/contact', lazy: page(pages.contact, (m) => m.ContactPage) },
      { path: '/account', lazy: page(pages.account, (m) => m.AccountPage) },
      {
        path: '/caregivers/join',
        lazy: page(pages.joinCaregivers, (m) => m.JoinCaregiversPage),
      },
      { path: '*', lazy: page(pages.notFound, (m) => m.NotFoundPage) },
    ],
  },
])

/**
 * Warms every page chunk once the browser is idle after the first load, so
 * later navigations (and their transitions) start instantly. Skipped when
 * the user has asked the browser to save data.
 */
export function prefetchPages() {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection
  if (connection?.saveData) return

  const run = () => Object.values(pages).forEach((load) => void load())
  if (typeof window.requestIdleCallback === 'function')
    window.requestIdleCallback(run, { timeout: 4000 })
  else window.setTimeout(run, 2500)
}
