import { MotionConfig } from 'framer-motion'
import { useLocation } from 'react-router-dom'

import { RouteTransition } from '@/shared/components/RouteTransition'
import { SiteFooter } from '@/shared/components/SiteFooter'
import { SiteHeader } from '@/shared/components/SiteHeader'
import { SmoothScroll } from '@/shared/scroll/SmoothScrollProvider'

export function SiteLayout() {
  const { pathname } = useLocation()
  const isCareLanding = pathname === '/find-care'

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <div
        className={
          isCareLanding ? 'site-layout care-landing-layout' : 'site-layout'
        }
      >
        <a
          className="gl rounded-btn bg-charcoal fixed top-2 left-2 z-[60] -translate-y-24 px-4 py-2 text-sm text-white transition-transform focus:translate-y-0"
          href="#main-content"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main-content">
          <RouteTransition />
        </main>
        {!isCareLanding && <SiteFooter />}
      </div>
    </MotionConfig>
  )
}
