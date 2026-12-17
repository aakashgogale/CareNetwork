import { motion, type MotionValue, useTransform } from 'framer-motion'
import type { ReactNode } from 'react'

import { communityTiles, safety } from '@/features/home/data/homeContent'
import { Icon } from '@/shared/components/Icon'
import { ButtonLink } from '@/shared/ui/Button'
import { FadeIn, SplitText } from '@/shared/ui/motion'
import { easeOutExpo, useParallax } from '@/shared/ui/motionUtils'
import { Subheading } from '@/shared/ui/Subheading'

function GlassCard({
  children,
  className,
  progress,
  speed,
  delay,
}: {
  children: ReactNode
  className: string
  progress: MotionValue<number>
  speed: number
  delay: number
}) {
  const y = useTransform(progress, [0, 1], [speed, -speed])
  return (
    <motion.div className={`absolute ${className}`} style={{ y }}>
      <motion.div
        className="rounded-card border border-white/20 bg-[#6d6258]/55 p-4 text-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)] backdrop-blur-xl"
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 1, delay, ease: easeOutExpo }}
        viewport={{ once: true, amount: 0.5 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

export function SafetySection() {
  const { ref, y, progress } = useParallax<HTMLDivElement>(40)
  const sender = communityTiles[0]

  return (
    <section
      aria-labelledby="safety-title"
      className="grid scroll-mt-10 items-center gap-12 px-4 py-24 lg:grid-cols-12 lg:gap-3 lg:py-32"
      id="safety"
    >
      <div className="lg:col-span-4">
        <SplitText
          className="text-vw-[11] sm:text-vw-[7] lg:text-vw-[4.4] leading-[1]"
          id="safety-title"
          lines={safety.title}
        />
        <FadeIn delay={0.15}>
          <hr className="border-stroke my-8 w-full max-w-sm" />
          <p className="text-[0.85rem]">{safety.label}</p>
          <p className="text-body mt-4 max-w-sm text-[0.9rem] leading-[1.5]">
            {safety.text}
          </p>
          <ButtonLink className="mt-8" to={safety.cta.href}>
            {safety.cta.label}
          </ButtonLink>
        </FadeIn>
      </div>

      <div
        className="relative min-h-[34rem] sm:min-h-[42rem] lg:col-span-7 lg:col-start-6"
        ref={ref}
      >
        <div className="rounded-card bg-sand absolute inset-y-0 left-1/2 w-[78%] -translate-x-1/2 overflow-hidden sm:w-[58%]">
          <motion.img
            alt={safety.imageAlt}
            className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover"
            loading="lazy"
            src={safety.image}
            style={{ y }}
          />
        </div>

        <GlassCard
          className="top-[8%] right-0 w-52 sm:right-[6%]"
          delay={0.1}
          progress={progress}
          speed={70}
        >
          <Subheading className="text-white/70">Background check</Subheading>
          <p className="mt-6 flex items-center justify-between text-2xl tracking-[-0.03em]">
            Completed
            <span className="bg-sage grid h-6 w-6 place-items-center rounded-full">
              <Icon name="check" size={14} />
            </span>
          </p>
          <Subheading className="text-white/60">Nov 02, 2026</Subheading>
        </GlassCard>

        <GlassCard
          className="bottom-[26%] left-0 w-64 sm:w-72"
          delay={0.25}
          progress={progress}
          speed={40}
        >
          <div className="flex gap-3">
            {sender && (
              <img
                alt=""
                className="h-9 w-9 shrink-0 rounded-full object-cover"
                src={sender.image}
              />
            )}
            <div>
              <Subheading className="text-white/70">
                Inbox | {sender?.name}
              </Subheading>
              <p className="mt-1 text-[0.8rem] leading-snug text-white/90">
                Hi Sarah! I’m free Tuesdays and Thursdays after 3pm and happy to
                do school pickups.
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard
          className="right-0 bottom-[6%] w-60 sm:w-64"
          delay={0.4}
          progress={progress}
          speed={100}
        >
          <Subheading className="text-white/70">Safety on profile</Subheading>
          <ul className="mt-3 grid gap-2 text-[0.85rem]">
            <li className="flex items-center justify-between">
              Identity verified{' '}
              <Icon className="text-[#bfe3a3]" name="check" size={15} />
            </li>
            <li className="flex items-center justify-between">
              Registry search{' '}
              <Icon className="text-[#bfe3a3]" name="check" size={15} />
            </li>
            <li className="flex items-center justify-between text-white/60">
              Motor vehicle report <Subheading>Request</Subheading>
            </li>
          </ul>
        </GlassCard>
      </div>
    </section>
  )
}
