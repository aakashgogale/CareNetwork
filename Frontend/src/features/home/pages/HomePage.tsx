import { useEffect } from 'react'

import { PlanCard, ServiceCard } from '@/features/home/components/ShowcaseCards'
import { ctas, plans, showcases } from '@/features/home/data/homeContent'
import { CareGuideSection } from '@/features/home/sections/CareGuideSection'
import { CommunitySection } from '@/features/home/sections/CommunitySection'
import { FaqSection } from '@/features/home/sections/FaqSection'
import { FeaturesSection } from '@/features/home/sections/FeaturesSection'
import { HeroSection } from '@/features/home/sections/HeroSection'
import { HowItWorksSection } from '@/features/home/sections/HowItWorksSection'
import { IntroSection } from '@/features/home/sections/IntroSection'
import { SafetySection } from '@/features/home/sections/SafetySection'
import {
  ShowcaseCta,
  ShowcaseSection,
} from '@/features/home/sections/ShowcaseSection'
import { careServices } from '@/shared/constants/services'

export function HomePage() {
  useEffect(() => {
    document.title = 'CareNetwork | Trusted local caregivers, close to home'
  }, [])

  // Capped at 1920px: ultra-wide screens see the 1920 composition, centered.
  return (
    <div className="gl bg-cream mx-auto max-w-[1920px]">
      <HeroSection />
      <IntroSection />
      <FeaturesSection />

      <ShowcaseSection {...showcases.care}>
        {careServices.map((service) => (
          <ServiceCard key={service.slug} service={service} />
        ))}
      </ShowcaseSection>
      <ShowcaseCta {...ctas.care} />

      <ShowcaseSection {...showcases.membership}>
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </ShowcaseSection>
      <ShowcaseCta {...ctas.membership} />

      <CommunitySection />
      <SafetySection />
      <HowItWorksSection />
      <CareGuideSection />
      <FaqSection />
    </div>
  )
}
