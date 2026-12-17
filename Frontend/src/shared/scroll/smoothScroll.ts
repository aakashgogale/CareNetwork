import type Lenis from 'lenis'

/**
 * Module-level handle on the page's Lenis instance.
 *
 * Components never hold Lenis in React state or context, so reading or driving
 * the scroll never causes a re-render. When Lenis is off (reduced motion, or
 * before it starts) every helper falls back to native scrolling.
 */
let lenis: Lenis | null = null

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t))
const scrollListeners = new Set<() => void>()

export function setLenis(instance: Lenis | null) {
  lenis = instance
}

export function getLenis() {
  return lenis
}

/** Called by the provider on every Lenis scroll frame. */
export function notifyScroll() {
  scrollListeners.forEach((listener) => listener())
}

/** Runs `listener` on every smooth-scroll frame (e.g. to keep GSAP ScrollTrigger in step). Returns an unsubscribe. */
export function onSmoothScroll(listener: () => void) {
  scrollListeners.add(listener)
  return () => {
    scrollListeners.delete(listener)
  }
}

type ScrollTarget = number | HTMLElement

/**
 * An element's document y position from layout offsets, minus its scroll-margin.
 * Unlike getBoundingClientRect this ignores transforms, so it stays correct while
 * the page is mid-transition (translated) or inside parallax layers.
 */
function layoutTop(element: HTMLElement) {
  let top = 0
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.offsetParent as HTMLElement | null
  )
    top += node.offsetTop
  const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop)
  return top - (Number.isNaN(margin) ? 0 : margin)
}

/** Scrolls to a y position or an element (respecting its scroll-margin), smoothly unless `immediate`. */
export function scrollToTarget(
  target: ScrollTarget,
  { immediate = false }: { immediate?: boolean } = {},
) {
  const top = typeof target === 'number' ? target : layoutTop(target)

  if (lenis) {
    // Page height may have just changed (new route), so re-measure before clamping.
    if (immediate) lenis.resize()
    lenis.scrollTo(top, {
      immediate,
      force: true,
      // Glides use a timed ease (not the wheel lerp) so long jumps feel deliberate.
      ...(immediate ? {} : { duration: 1.4, easing: easeOutExpo }),
    })
    return
  }

  window.scrollTo({ top, behavior: immediate ? 'instant' : 'smooth' })
}

/** Freezes page scrolling (e.g. while a full-screen menu is open). */
export function lockScroll(locked: boolean) {
  document.body.style.overflow = locked ? 'hidden' : ''
  if (locked) lenis?.stop()
  else lenis?.start()
}
