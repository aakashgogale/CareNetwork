import { onSmoothScroll } from '@/shared/scroll/smoothScroll'

type GsapModules = {
  gsap: typeof import('gsap').gsap
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger
}

let loading: Promise<GsapModules> | null = null

/**
 * Loads GSAP + ScrollTrigger on first use, in their own chunk, so they never
 * block the first paint. ScrollTrigger is registered once and kept in step
 * with Lenis so scrubbed timelines follow the smoothed scroll position.
 */
export function loadScrollTrigger(): Promise<GsapModules> {
  loading ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
    ([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger)
      onSmoothScroll(() => ScrollTrigger.update())
      return { gsap, ScrollTrigger }
    },
  )
  return loading
}
