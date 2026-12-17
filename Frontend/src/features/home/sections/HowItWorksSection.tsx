import { motion } from 'framer-motion'
import { useEffect, useRef, type RefObject } from 'react'

import { howItWorks } from '@/features/home/data/homeContent'
import { loadScrollTrigger } from '@/shared/scroll/gsap'
import { FadeIn, SplitText } from '@/shared/ui/motion'
import { useParallax } from '@/shared/ui/motionUtils'
import { Subheading } from '@/shared/ui/Subheading'

/** Desktop offsets: each step steps down and to the right, like a staircase. */
const offsets = [
  'lg:left-0 lg:top-0',
  'lg:left-[25%] lg:top-[10rem]',
  'lg:left-[50%] lg:top-[20rem]',
]

/**
 * Choreographs the steps with GSAP ScrollTrigger (loaded on demand).
 * Desktop: one scrubbed timeline tied to scroll position: each card rises,
 * then the dashed connector to the next step draws down and across.
 * Mobile: each card simply rises as it enters. Reduced motion: no animation.
 */
function useStepsChoreography(list: RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    const root = list.current
    if (!root) return
    let cancelled = false
    let media: { revert: () => void } | undefined

    void loadScrollTrigger().then(({ gsap }) => {
      if (cancelled) return
      const mm = gsap.matchMedia()
      media = mm
      mm.add(
        {
          desktop:
            '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          mobile:
            '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const steps = gsap.utils.toArray<HTMLElement>('[data-step]', root)
          const connectors = gsap.utils.toArray<HTMLElement>(
            '[data-connector]',
            root,
          )

          if (context.conditions?.desktop) {
            const timeline = gsap.timeline({
              defaults: { ease: 'power3.out' },
              scrollTrigger: {
                trigger: root,
                start: 'top 85%',
                end: 'bottom 70%',
                scrub: 0.6,
              },
            })
            steps.forEach((step, index) => {
              timeline.from(step, { autoAlpha: 0, y: 70, duration: 1 })
              const connector = connectors[index]
              if (!connector) return
              timeline
                .fromTo(
                  connector,
                  { clipPath: 'inset(0% 99% 100% 0%)' },
                  {
                    clipPath: 'inset(0% 99% 0% 0%)',
                    duration: 0.45,
                    ease: 'none',
                  },
                  '-=0.35',
                )
                .to(connector, {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: 0.45,
                  ease: 'none',
                })
            })
          } else {
            steps.forEach((step) =>
              gsap.from(step, {
                autoAlpha: 0,
                y: 40,
                duration: 1.1,
                ease: 'expo.out',
                scrollTrigger: { trigger: step, start: 'top 90%', once: true },
              }),
            )
          }
        },
      )
    })

    return () => {
      cancelled = true
      media?.revert()
    }
  }, [list])
}

export function HowItWorksSection() {
  const { ref, y } = useParallax<HTMLDivElement>(80)
  const stepsRef = useRef<HTMLOListElement>(null)
  useStepsChoreography(stepsRef)

  return (
    <section aria-labelledby="how-title" className="px-2" id="how-it-works">
      <div
        className="rounded-card bg-charcoal relative overflow-hidden text-white"
        ref={ref}
      >
        <motion.img
          alt=""
          className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover"
          loading="lazy"
          src={howItWorks.image}
          style={{ y }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/55" />

        <div className="relative px-4 pt-20 pb-6 md:px-8 md:pt-10">
          <FadeIn>
            <p className="max-w-md text-[1.2rem] leading-[1.22] tracking-[-0.015em] md:text-[1.35rem]">
              {howItWorks.intro}
            </p>
          </FadeIn>
          <SplitText
            className="text-vw-[15] md:text-vw-[8.5] mt-[14vh] leading-[0.9] tracking-[-0.05em] md:mt-[18vh]"
            id="how-title"
            lines={['How it works']}
          />

          <ol
            className="relative mt-10 flex flex-col gap-2 lg:mt-12 lg:block lg:h-[28.5rem]"
            ref={stepsRef}
          >
            {/* Dotted elbow connectors between steps (desktop) */}
            <span
              aria-hidden="true"
              className="absolute top-[8.5rem] left-[12%] hidden h-[5.5rem] w-[13%] border-b border-l border-dashed border-white/35 lg:block"
              data-connector
            />
            <span
              aria-hidden="true"
              className="absolute top-[18.5rem] left-[37%] hidden h-[5.5rem] w-[13%] border-b border-l border-dashed border-white/35 lg:block"
              data-connector
            />
            {howItWorks.steps.map((step, index) => (
              <li
                className={`rounded-card grid min-h-32 gap-4 border border-white/12 bg-white/10 p-4 backdrop-blur-md sm:grid-cols-2 lg:absolute lg:h-[8.5rem] lg:w-[48%] ${offsets[index]}`}
                data-step
                key={step.title}
              >
                <div className="flex flex-col justify-between gap-6">
                  <Subheading className="text-white/70">
                    [0{index + 1}]
                  </Subheading>
                  <h3 className="max-w-[12rem] text-[1.35rem] leading-[1.05] tracking-[-0.02em]">
                    {step.title}
                  </h3>
                </div>
                <p className="self-start text-[0.85rem] leading-[1.45] text-white/85">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
