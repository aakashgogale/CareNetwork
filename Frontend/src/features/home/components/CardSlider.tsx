import { motion } from 'framer-motion'
import { Children, useEffect, useRef, useState, type ReactNode } from 'react'

import { Icon } from '@/shared/components/Icon'
import { easeOutExpo } from '@/shared/ui/motionUtils'

/** Horizontal, snap-scrolling card row with prev/next controls (4 cards visible on desktop). */
export function CardSlider({
  children,
  label,
}: {
  children: ReactNode
  label: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    // Re-render only when an edge is reached or left, not on every scroll event.
    const update = () => {
      const max = track.scrollWidth - track.clientWidth
      const start = track.scrollLeft <= 4
      const end = track.scrollLeft >= max - 4
      setEdges((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end },
      )
    }
    update()
    track.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      track.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current
    const item = track?.firstElementChild as HTMLElement | null
    if (!track || !item) return
    track.scrollBy({
      left: direction * (item.offsetWidth + 8),
      behavior: 'smooth',
    })
  }

  return (
    <div>
      <div
        aria-label={label}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth px-4 md:-mx-8 md:scroll-px-8 md:px-8"
        ref={trackRef}
        role="region"
        tabIndex={0}
      >
        {Children.map(children, (child, index) => (
          <motion.div
            className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[calc((100%-1.5rem)/4)]"
            initial={{ opacity: 0, y: 60 }}
            transition={{
              duration: 1,
              delay: (index % 4) * 0.08,
              ease: easeOutExpo,
            }}
            viewport={{ once: true, amount: 0.25 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {child}
          </motion.div>
        ))}
      </div>
      <div className="mt-6 flex justify-center gap-1.5">
        <button
          aria-label="Previous"
          className="group rounded-btn text-heading hover:bg-cream-dark ease-out-expo grid h-9 w-11 place-items-center bg-white transition-[background-color,color,scale] duration-300 active:scale-[0.94] disabled:bg-white/25 disabled:text-white/60"
          disabled={edges.start}
          onClick={() => scroll(-1)}
          type="button"
        >
          <span className="-scale-x-100">
            <Icon
              className="ease-out-expo transition-transform duration-500 group-enabled:group-hover:translate-x-0.5"
              name="arrowRight"
              size={16}
            />
          </span>
        </button>
        <button
          aria-label="Next"
          className="group rounded-btn text-heading hover:bg-cream-dark ease-out-expo grid h-9 w-11 place-items-center bg-white transition-[background-color,color,scale] duration-300 active:scale-[0.94] disabled:bg-white/25 disabled:text-white/60"
          disabled={edges.end}
          onClick={() => scroll(1)}
          type="button"
        >
          <Icon
            className="ease-out-expo transition-transform duration-500 group-enabled:group-hover:translate-x-0.5"
            name="arrowRight"
            size={16}
          />
        </button>
      </div>
    </div>
  )
}
