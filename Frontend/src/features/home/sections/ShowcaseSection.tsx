import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

import { CardSlider } from '@/features/home/components/CardSlider'
import type { Tone } from '@/shared/constants/services'
import { ArrowLink, ButtonLink } from '@/shared/ui/Button'
import { FadeIn, SplitText } from '@/shared/ui/motion'
import { useParallax } from '@/shared/ui/motionUtils'
import { Subheading } from '@/shared/ui/Subheading'
import { toneClasses } from '@/shared/ui/tones'

type ShowcaseProps = {
  id: string
  number: string
  title: string
  text: string
  image: string
  imageAlt: string
  children: ReactNode
}

/** Full-bleed numbered panel: giant title over a photo, intro copy and a card slider. */
export function ShowcaseSection({
  id,
  number,
  title,
  text,
  image,
  imageAlt,
  children,
}: ShowcaseProps) {
  const { ref, y } = useParallax<HTMLDivElement>(90)

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="scroll-mt-2 px-2"
      id={id}
    >
      <div
        className="rounded-card bg-charcoal relative overflow-hidden text-white"
        ref={ref}
      >
        <motion.img
          alt={imageAlt}
          className="absolute inset-x-0 -top-[12%] h-[124%] w-full object-cover"
          loading="lazy"
          src={image}
          style={{ y }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/30 to-black/60" />

        <div className="relative px-4 pt-20 pb-10 md:px-8 md:pt-24">
          <SplitText
            className="text-vw-[15] md:text-vw-[8.5] text-center leading-[0.9] tracking-[-0.05em] md:text-left"
            id={`${id}-title`}
            lines={[title]}
          />
          <FadeIn className="mx-auto mt-[22vh] max-w-md text-center md:mx-0 md:mt-[34vh] md:text-left">
            <Subheading className="text-white/70">{number}</Subheading>
            <p className="mt-3 text-[1.2rem] leading-[1.22] tracking-[-0.015em] md:text-[1.35rem]">
              {text}
            </p>
          </FadeIn>
          <div className="mt-10">
            <CardSlider label={`${title} options`}>{children}</CardSlider>
          </div>
        </div>
      </div>
    </section>
  )
}

type CtaProps = {
  lead: string
  accent: string
  tone: Tone
  text: string
  link: { label: string; href: string }
  button: { label: string; href: string }
}

/** Two-column call to action that follows each showcase panel. */
export function ShowcaseCta({
  lead,
  accent,
  tone,
  text,
  link,
  button,
}: CtaProps) {
  return (
    <section className="grid gap-10 px-4 py-20 md:py-28 lg:grid-cols-12 lg:gap-3">
      <SplitText
        className="text-vw-[10] sm:text-vw-[6] lg:text-vw-[3.6] leading-[1] lg:col-span-5"
        lines={[lead, <span className={toneClasses[tone].text}>{accent}</span>]}
      />
      <FadeIn className="max-w-sm lg:col-span-4 lg:col-start-7" delay={0.15}>
        <p className="text-body text-[0.9rem] leading-[1.5]">{text}</p>
        <ArrowLink className="mt-10" to={link.href} underline>
          {link.label}
        </ArrowLink>
        <ButtonLink className="mt-6" to={button.href}>
          {button.label}
        </ButtonLink>
      </FadeIn>
    </section>
  )
}
