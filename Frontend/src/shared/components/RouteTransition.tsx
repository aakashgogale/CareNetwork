import { AnimatePresence, motion } from 'framer-motion'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  useLocation,
  useNavigationType,
  useOutlet,
  type Location,
  type NavigationType,
} from 'react-router-dom'

import { scrollToTarget } from '@/shared/scroll/smoothScroll'
import { easeOutExpo } from '@/shared/ui/motionUtils'

/** Scroll position of every visited history entry, so Back/Forward land where the user left. */
const savedPositions = new Map<string, number>()

function findHashTarget(hash: string) {
  if (!hash) return null
  return document.getElementById(decodeURIComponent(hash.slice(1)))
}

/** Where an entry should land: its remembered spot on Back/Forward, else its #hash target, else the top. */
function scrollTargetFor(location: Location, navigationType: NavigationType) {
  const saved =
    navigationType === 'POP' ? savedPositions.get(location.key) : undefined
  return saved ?? findHashTarget(location.hash) ?? 0
}

function PageFrame({
  location,
  navigationType,
  children,
}: {
  location: Location
  navigationType: NavigationType
  children: ReactNode
}) {
  // Freeze the entry this page was mounted for; later same-page hash changes are handled by the parent.
  const [entry] = useState(() => ({ location, navigationType }))

  // Runs once the previous page has finished leaving and this one is in the DOM:
  // jump (no animation) to where the entry should land.
  useLayoutEffect(() => {
    scrollToTarget(scrollTargetFor(entry.location, entry.navigationType), {
      immediate: true,
    })
  }, [entry])

  return (
    <motion.div
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: easeOutExpo },
      }}
      exit={{
        opacity: 0,
        transition: { duration: 0.25, ease: [0.4, 0, 1, 1] },
      }}
      initial={{ opacity: 0, y: 28 }}
    >
      {/* The header is fixed; inner pages need room beneath it. The homepage hero sits under it. */}
      {entry.location.pathname !== '/' && (
        <div aria-hidden="true" className="h-16 lg:h-20" />
      )}
      {children}
    </motion.div>
  )
}

/**
 * Router outlet with page transitions: the old page fades out, then the new
 * page rises in. Also owns scroll restoration and in-page anchor scrolling,
 * so scroll jumps happen between pages rather than on top of the old one.
 */
export function RouteTransition() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const outlet = useOutlet()
  const previous = useRef(location)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])

  useLayoutEffect(() => {
    const before = previous.current
    previous.current = location
    if (before.key === location.key) return

    savedPositions.set(before.key, window.scrollY)
    // A new page restores its own scroll when it mounts (see PageFrame).
    if (before.pathname !== location.pathname) return

    // Same page: glide there. Query-only updates (e.g. filters) keep their place.
    const queryOnly =
      navigationType !== 'POP' &&
      !location.hash &&
      before.search !== location.search
    if (!queryOnly) scrollToTarget(scrollTargetFor(location, navigationType))
  }, [location, navigationType])

  return (
    <AnimatePresence initial={false} mode="wait">
      <PageFrame
        key={location.pathname}
        location={location}
        navigationType={navigationType}
      >
        {outlet}
      </PageFrame>
    </AnimatePresence>
  )
}
