import { motion } from 'framer-motion'

import { intro } from '@/features/home/data/homeContent'
import { ButtonLink } from '@/shared/ui/Button'
import { FadeIn, SplitText } from '@/shared/ui/motion'
import { useParallax } from '@/shared/ui/motionUtils'

export function IntroSection() {
  const { ref, y } = useParallax<HTMLDivElement>(60)

  return (
    <section className="from-cream via-cream to-sand overflow-hidden bg-gradient-to-b">
      <div className="grid min-h-[100svh] items-center gap-12 px-4 pt-24 pb-0 lg:grid-cols-12 lg:gap-3 lg:pt-0">
        <div className="order-2 lg:order-1 lg:col-span-7" ref={ref}>
          <motion.div
            className="rounded-card relative mx-auto aspect-[5/4] w-full max-w-3xl overflow-hidden lg:aspect-square lg:max-w-none"
            initial={{ clipPath: 'inset(15% 10% 15% 10%)' }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true, amount: 0.3 }}
            whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          >
            <motion.img
              alt={intro.imageAlt}
              className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover"
              loading="lazy"
              src={intro.image}
              style={{ y }}
            />
          </motion.div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-4 lg:col-start-9">
          <SplitText
            className="text-vw-[11] sm:text-vw-[7] lg:text-vw-[4.2] leading-[1]"
            lines={intro.title}
          />
          <FadeIn delay={0.2}>
            <hr className="border-stroke my-8 w-full max-w-sm" />
            <p className="text-body max-w-sm text-[0.9rem] leading-[1.5]">
              {intro.text}
            </p>
            <ButtonLink className="mt-8" to={intro.cta.href}>
              {intro.cta.label}
            </ButtonLink>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
