import { AnimatePresence, motion } from 'framer-motion'
import { useId, useState, type CSSProperties } from 'react'

import { faqs } from '@/features/home/data/homeContent'
import { Icon } from '@/shared/components/Icon'
import { FadeIn, SplitText } from '@/shared/ui/motion'
import { easeOutExpo } from '@/shared/ui/motionUtils'

/**
 * Decorative stack of soft badges that bob gently, echoing the falling pills in the reference.
 * The bob is a CSS animation (compositor thread, zero JavaScript per frame); each badge's resting
 * tilt sits on an outer wrapper so the keyframes stay a plain, compositable transform.
 */
function FloatingBadges() {
  const badges = [
    { size: 'h-24 w-24', x: 'left-6', y: 'top-0', rotate: -18, duration: 5.5 },
    { size: 'h-20 w-20', x: 'left-20', y: 'top-20', rotate: 14, duration: 6.5 },
    { size: 'h-24 w-24', x: 'left-8', y: 'top-40', rotate: -6, duration: 7 },
  ]
  return (
    <div aria-hidden="true" className="relative mt-16 hidden h-72 lg:block">
      {badges.map((badge, index) => (
        <div
          className={`absolute ${badge.x} ${badge.y} ${badge.size}`}
          key={index}
          style={{ rotate: `${badge.rotate}deg` }}
        >
          <div
            className="animate-bob grid h-full w-full place-items-center rounded-full bg-[radial-gradient(circle_at_30%_28%,#c3d7a8,#7f9a70_55%,#5d7552)] text-white/55 shadow-[inset_-6px_-8px_16px_rgba(0,0,0,0.18),0_18px_30px_-16px_rgba(60,80,50,0.6)] motion-reduce:animate-none"
            style={{ '--bob-duration': `${badge.duration}s` } as CSSProperties}
          >
            <Icon name="heart" size={30} strokeWidth={2.2} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(null)
  const baseId = useId()

  return (
    <section
      aria-labelledby="faq-title"
      className="grid scroll-mt-10 gap-12 px-4 py-24 lg:grid-cols-12 lg:gap-3 lg:py-32"
      id="faq"
    >
      <div className="lg:col-span-5 lg:pl-[4%]">
        <SplitText
          className="text-vw-[10] sm:text-vw-[6] lg:text-vw-[3.3] leading-[1]"
          id="faq-title"
          lines={[
            'Frequently',
            <span className="pl-[1.1em]">asked questions</span>,
          ]}
        />
        <FadeIn delay={0.15}>
          <p className="mt-10 max-w-sm text-[1.2rem] leading-[1.2] tracking-[-0.015em] lg:ml-[3.6rem]">
            Find answers to common questions about memberships, billing and
            safety on CareNetwork.
          </p>
        </FadeIn>
        <FloatingBadges />
      </div>

      <FadeIn className="lg:col-span-5 lg:col-start-7 lg:mt-40" delay={0.1}>
        {faqs.map((faq, index) => {
          const isOpen = open === index
          const panelId = `${baseId}-panel-${index}`
          const buttonId = `${baseId}-button-${index}`
          return (
            <div
              className="border-stroke border-t border-dotted last:border-b"
              key={faq.question}
            >
              <h3>
                <button
                  aria-controls={panelId}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 py-4 text-left text-[0.9rem] tracking-normal"
                  id={buttonId}
                  onClick={() => setOpen(isOpen ? null : index)}
                  type="button"
                >
                  {faq.question}
                  <Icon
                    className={`ease-out-expo shrink-0 transition-transform duration-500 ${isOpen ? 'rotate-180' : ''}`}
                    name="chevronDown"
                    size={16}
                  />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    animate={{ height: 'auto', opacity: 1 }}
                    aria-labelledby={buttonId}
                    className="overflow-hidden"
                    exit={{ height: 0, opacity: 0 }}
                    id={panelId}
                    initial={{ height: 0, opacity: 0 }}
                    role="region"
                    transition={{ duration: 0.5, ease: easeOutExpo }}
                  >
                    <p className="text-body max-w-lg pb-5 text-[0.85rem] leading-[1.55]">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </FadeIn>
    </section>
  )
}
