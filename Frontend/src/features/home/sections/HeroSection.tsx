import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { useRef, useState } from 'react'

import { HeroMedia } from '@/features/home/components/HeroMedia'
import { hero } from '@/features/home/data/homeContent'
import { Icon } from '@/shared/components/Icon'
import { ArrowLink, ButtonLink } from '@/shared/ui/Button'
import { SplitText } from '@/shared/ui/motion'
import { easeOutExpo } from '@/shared/ui/motionUtils'
import { Subheading } from '@/shared/ui/Subheading'

function PromoCard({ onClose }: { onClose: () => void }) {
  const { promo } = hero
  return (
    <motion.aside
      animate={{ opacity: 1, y: 0 }}
      aria-label="Most popular service"
      className="rounded-card text-heading absolute bottom-2 left-2 z-20 hidden w-[min(32rem,calc(100%-1rem))] gap-4 bg-white p-2 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.6)] md:flex"
      exit={{ opacity: 0, y: 30 }}
      initial={{ opacity: 0, y: 40 }}
      transition={{ duration: 1, delay: 1.4, ease: easeOutExpo }}
    >
      <div className="rounded-btn bg-sage-soft relative h-36 w-36 shrink-0 overflow-hidden">
        <img alt="" className="h-full w-full object-cover" src={promo.image} />
        <Subheading className="rounded-btn absolute top-1.5 left-1.5 bg-white px-1.5 py-1 tracking-normal normal-case">
          {promo.badge}
        </Subheading>
      </div>
      <div className="flex flex-1 flex-col py-3 pr-2">
        <Subheading className="text-body/70">{promo.category}</Subheading>
        <p className="mt-1.5 text-[1.15rem] tracking-[-0.02em]">
          {promo.title}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3">
          <ArrowLink to={promo.learnMore}>Learn more</ArrowLink>
          <ButtonLink tone="sage" to={promo.getStarted} variant="tone">
            Get started
          </ButtonLink>
        </div>
      </div>
      <button
        aria-label="Dismiss"
        className="bg-cream-dark text-body hover:bg-stroke absolute top-2 right-2 grid h-6 w-6 place-items-center rounded-full transition-colors"
        onClick={onClose}
        type="button"
      >
        <Icon name="close" size={12} />
      </button>
    </motion.aside>
  )
}

export function HeroSection() {
  const ref = useRef<HTMLElement>(null)
  const [promoOpen, setPromoOpen] = useState(true)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  return (
    <section
      className="bg-charcoal relative h-[100svh] min-h-[36rem] overflow-hidden text-white"
      ref={ref}
    >
      <HeroMedia section={ref} y={imageY} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/25 to-black/45" />

      <motion.div
        className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center"
        style={{ opacity: contentOpacity }}
      >
        <SplitText
          as="h1"
          className="text-vw-[10.5] sm:text-vw-[8] lg:text-vw-[5.2] leading-[0.98] text-balance"
          lineClassName="sm:block"
          delay={0.35}
          lines={hero.title}
          onMount
        />
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 16 }}
          transition={{ duration: 1, delay: 1, ease: easeOutExpo }}
        >
          <ButtonLink
            arrow
            className="mt-7 px-4 py-2.5 text-sm"
            to={hero.cta.href}
          >
            {hero.cta.label}
          </ButtonLink>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {promoOpen && <PromoCard onClose={() => setPromoOpen(false)} />}
      </AnimatePresence>
    </section>
  )
}
