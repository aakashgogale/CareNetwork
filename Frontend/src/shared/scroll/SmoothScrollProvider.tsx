import { cancelFrame, frame, type FrameData } from 'framer-motion'
import Lenis from 'lenis'
import { useEffect } from 'react'

import { notifyScroll, setLenis } from '@/shared/scroll/smoothScroll'
import 'lenis/dist/lenis.css'

const reducedMotion = '(prefers-reduced-motion: reduce)'

/**
 * Starts Lenis smooth scrolling for the window. Renders nothing.
 *
 * Lenis is advanced from Motion's frame loop, so scroll position and every
 * scroll-linked Motion value update in the same animation frame (one rAF loop,
 * no drift). Touch scrolling stays native; nested scroll areas keep their own
 * scrolling. Users who prefer reduced motion get plain native scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    const query = window.matchMedia(reducedMotion)
    let lenis: Lenis | null = null

    const update = ({ timestamp }: FrameData) => lenis?.raf(timestamp)

    const start = () => {
      // Damped (frame-rate independent) lerp: the smoothest feel for continuous wheel input.
      lenis = new Lenis({ autoRaf: false, lerp: 0.1, allowNestedScroll: true })
      lenis.on('scroll', notifyScroll)
      setLenis(lenis)
      frame.update(update, true)
    }

    const stop = () => {
      cancelFrame(update)
      lenis?.destroy()
      lenis = null
      setLenis(null)
    }

    const sync = () => {
      if (query.matches) stop()
      else if (!lenis) start()
    }

    sync()
    query.addEventListener('change', sync)
    return () => {
      query.removeEventListener('change', sync)
      stop()
    }
  }, [])

  return null
}
