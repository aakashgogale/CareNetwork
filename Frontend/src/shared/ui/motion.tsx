import { motion, useInView, type Variants } from 'framer-motion'
import {
  useRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from 'react'

import { easeOutExpo } from '@/shared/ui/motionUtils'

type FadeInProps = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  x?: number
  amount?: number
}

/** Fades and slides its children into place the first time they scroll into view. */
export function FadeIn({
  children,
  className,
  delay = 0,
  y = 40,
  x = 0,
  amount = 0.2,
}: FadeInProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x }}
      transition={{ duration: 1, delay, ease: easeOutExpo }}
      viewport={{ once: true, amount }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
    >
      {children}
    </motion.div>
  )
}

const wordVariants: Variants = {
  hidden: { y: '110%' },
  visible: (i: number) => ({
    y: '0%',
    transition: { duration: 1.1, delay: i * 0.05, ease: easeOutExpo },
  }),
}

type SplitTextProps = {
  /** Lines of text; each entry renders on its own line. */
  lines: ReactNode[]
  as?: ElementType
  className?: string
  /** Animate immediately on mount (hero) instead of when scrolled into view. */
  onMount?: boolean
  delay?: number
  id?: string
  /** Display of each line. Pass e.g. `lg:block` to let lines flow and wrap together on small screens. */
  lineClassName?: string
}

/**
 * Reveals a heading word by word, each word rising out of a clipped line.
 * String lines are split into words; non-string lines animate as one unit.
 */
export function SplitText({
  lines,
  as: Tag = 'h2',
  className,
  onMount = false,
  delay = 0,
  id,
  lineClassName = 'block',
}: SplitTextProps) {
  let index = Math.round(delay / 0.05)
  const trigger = onMount
    ? { initial: 'hidden', animate: 'visible' }
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, amount: 0.4 },
      }

  return (
    <Tag className={className} id={id}>
      <motion.span className="block" {...trigger}>
        {lines.map((line, lineIndex) => {
          const parts = typeof line === 'string' ? line.split(' ') : [line]
          return (
            <span className={lineClassName} key={lineIndex}>
              {parts.map((part, partIndex) => {
                const i = index++
                return (
                  <span
                    className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top"
                    key={partIndex}
                  >
                    <motion.span
                      className="inline-block"
                      custom={i}
                      variants={wordVariants}
                    >
                      {part}
                      {partIndex < parts.length - 1 ||
                      lineIndex < lines.length - 1
                        ? ' '
                        : ''}
                    </motion.span>
                  </span>
                )
              })}
            </span>
          )
        })}
      </motion.span>
    </Tag>
  )
}

/**
 * Infinite horizontal marquee. Content is duplicated so the loop is seamless.
 * Runs as a CSS animation on the compositor and pauses while off-screen.
 */
export function Marquee({
  children,
  duration = 18,
  className = '',
}: {
  children: ReactNode
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { margin: '120px' })

  return (
    <div className={`overflow-hidden ${className}`} ref={ref}>
      <div
        className="animate-marquee flex w-max motion-reduce:animate-none"
        style={
          {
            '--marquee-duration': `${duration}s`,
            animationPlayState: visible ? 'running' : 'paused',
          } as CSSProperties
        }
      >
        <div className="flex shrink-0">{children}</div>
        <div aria-hidden="true" className="flex shrink-0">
          {children}
        </div>
      </div>
    </div>
  )
}
