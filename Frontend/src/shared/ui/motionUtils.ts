import { useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef, type RefObject } from 'react'

/** House easing: a long, soft deceleration. */
export const easeOutExpo = [0.16, 1, 0.3, 1] as const

/** Returns a ref to attach to a section and a y value that drifts as it scrolls through the viewport. */
export function useParallax<T extends HTMLElement>(
  distance = 80,
): {
  ref: RefObject<T | null>
  y: MotionValue<number>
  progress: MotionValue<number>
} {
  const ref = useRef<T>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance])
  return { ref, y, progress: scrollYProgress }
}
