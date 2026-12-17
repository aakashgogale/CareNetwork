import { features } from '@/features/home/data/homeContent'
import { Icon } from '@/shared/components/Icon'
import { FadeIn, SplitText } from '@/shared/ui/motion'

export function FeaturesSection() {
  return (
    <section
      aria-labelledby="features-title"
      className="from-sand to-cream bg-gradient-to-b px-4 pt-16 pb-24 lg:pt-10"
    >
      <SplitText
        className="text-vw-[9] sm:text-vw-[5] lg:text-vw-[2.8] max-w-xl leading-[1.04]"
        id="features-title"
        lines={['Bringing trusted care', 'home, close to you']}
      />
      <div className="mt-14 grid gap-x-3 gap-y-14 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
        {features.map((feature, index) => (
          <FadeIn
            className="border-stroke border-t pt-3"
            delay={index * 0.1}
            key={feature.title}
          >
            <Icon className="text-heading" name={feature.icon} size={18} />
            <h3 className="mt-14 text-[1.15rem] tracking-[-0.02em] lg:mt-20">
              {feature.title}
            </h3>
            <p className="text-body mt-2 max-w-[22rem] text-[0.85rem] leading-[1.45]">
              {feature.text}
            </p>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}
