import {
  motion,
  useInView,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion'
import { useEffect, useRef, useState, type RefObject } from 'react'

import { hero } from '@/features/home/data/homeContent'
import { Icon } from '@/shared/components/Icon'
import { easeOutExpo } from '@/shared/ui/motionUtils'

function prefersSaveData() {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection
  return connection?.saveData === true
}

/**
 * Full-bleed hero background: the still photo paints first (it is the LCP
 * image), then the looping, muted video fades in over it once it is actually
 * playing. The video pauses whenever the hero is off-screen, offers a
 * pause/play control (WCAG 2.2.2), and is skipped entirely for users who
 * prefer reduced motion or have Data Saver on.
 */
export function HeroMedia({
  section,
  y,
}: {
  section: RefObject<HTMLElement | null>
  y: MotionValue<string>
}) {
  const reduceMotion = useReducedMotion()
  const [saveData] = useState(prefersSaveData)
  const withVideo = !reduceMotion && !saveData

  const video = useRef<HTMLVideoElement>(null)
  const [wantsPlay, setWantsPlay] = useState(true)
  const [ready, setReady] = useState(false)
  const inView = useInView(section, { amount: 0.05 })

  useEffect(() => {
    const element = video.current
    if (!element) return
    if (wantsPlay && inView) {
      element.muted = true // Required for autoplay; set as a property for Safari.
      // Autoplay can still be refused (e.g. iOS Low Power Mode): show the play button instead.
      element.play().catch(() => setWantsPlay(false))
    } else {
      element.pause()
    }
  }, [wantsPlay, inView, withVideo])

  return (
    <>
      <motion.div className="absolute inset-0" style={{ y }}>
        <motion.div
          animate={{ scale: 1 }}
          className="h-full w-full"
          initial={{ scale: 1.18 }}
          transition={{ duration: 2.6, ease: easeOutExpo }}
        >
          <img
            alt={hero.imageAlt}
            className="absolute inset-0 h-full w-full object-cover"
            fetchPriority="high"
            src={hero.image}
          />
          {withVideo && (
            <video
              aria-hidden="true"
              autoPlay
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100"
              data-ready={ready}
              disablePictureInPicture
              disableRemotePlayback
              loop
              muted
              onPlaying={() => setReady(true)}
              playsInline
              preload="auto"
              ref={video}
              tabIndex={-1}
            >
              <source src={hero.video.src} type={hero.video.type} />
            </video>
          )}
        </motion.div>
      </motion.div>

      {withVideo && (
        <button
          aria-label={
            wantsPlay ? 'Pause background video' : 'Play background video'
          }
          className="ease-out-expo absolute right-3 bottom-3 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-md transition-[background-color,scale] duration-300 hover:bg-black/45 active:scale-95 md:right-4 md:bottom-4"
          onClick={() => setWantsPlay(!wantsPlay)}
          type="button"
        >
          <Icon name={wantsPlay ? 'pause' : 'play'} size={16} />
        </button>
      )}
    </>
  )
}
