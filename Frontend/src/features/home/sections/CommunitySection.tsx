import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import {
  communityTiles,
  type CommunityTile,
} from '@/features/home/data/homeContent'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { ArrowGlyph } from '@/shared/ui/Button'
import { FadeIn, SplitText } from '@/shared/ui/motion'
import { Subheading } from '@/shared/ui/Subheading'

/**
 * Desktop placement for each tile: position (% of section), width and parallax speed.
 * Widths are in capped viewport units (identical to the original rem sizes at 1440px)
 * so the scatter keeps its proportions, and stays on-screen, from 1024px to ultra-wide.
 */
const fluid = (units: number) => `calc(var(--fluid) * ${units})`
const layout = [
  { top: '6%', left: '1%', width: fluid(12.22), speed: 220 },
  { top: '14%', left: '13%', width: fluid(15.56), speed: 90 },
  { top: '2%', left: '71%', width: fluid(13.33), speed: 260 },
  { top: '26%', left: '85%', width: fluid(12.22), speed: 120 },
  { top: '60%', left: '4%', width: fluid(13.89), speed: 180 },
  { top: '66%', left: '72%', width: fluid(15.56), speed: 140 },
]

function TileCard({ tile }: { tile: CommunityTile }) {
  return (
    <Link
      aria-label={`${tile.name}, ${tile.role}. View profile`}
      className="group rounded-btn bg-sand relative block overflow-hidden"
      to={`/caregivers/${tile.providerId}`}
    >
      <img
        alt=""
        className="ease-out-expo aspect-[3/4] w-full object-cover transition-transform duration-1000 group-hover:scale-105"
        loading="lazy"
        src={tile.image}
      />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-black/0 p-3 pt-10 text-white">
        <span className="block text-[0.9rem]">{tile.name}</span>
        <Subheading className="text-white/75">{tile.role}</Subheading>
      </span>
    </Link>
  )
}

function ParallaxTile({
  tile,
  index,
  progress,
}: {
  tile: CommunityTile
  index: number
  progress: MotionValue<number>
}) {
  const place = layout[index % layout.length]!
  const y = useTransform(progress, [0, 1], [place.speed, -place.speed])
  return (
    <motion.div
      className="absolute"
      style={{ top: place.top, left: place.left, width: place.width, y }}
    >
      <TileCard tile={tile} />
    </motion.div>
  )
}

/** Desktop: scattered parallax tiles drifting around a sticky heading. */
function ScatteredLayout({ heading }: { heading: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  return (
    <div className="relative h-[170vh]" ref={ref}>
      {communityTiles.map((tile, index) => (
        <ParallaxTile
          index={index}
          key={tile.name}
          progress={scrollYProgress}
          tile={tile}
        />
      ))}
      <div className="sticky top-0 flex h-[100svh] items-center">
        <div className="mx-auto w-[38%]">{heading}</div>
      </div>
    </div>
  )
}

/** Mobile & tablet: heading followed by a tile grid. */
function GridLayout({ heading }: { heading: ReactNode }) {
  return (
    <div className="py-24 text-center">
      <div className="mx-auto max-w-xl [&_.flex]:justify-center">{heading}</div>
      <div className="mt-12 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {communityTiles.map((tile, index) => (
          <FadeIn delay={(index % 3) * 0.08} key={tile.name}>
            <TileCard tile={tile} />
          </FadeIn>
        ))}
      </div>
    </div>
  )
}

export function CommunitySection() {
  // Mount only the layout in use, so the hidden one runs no scroll work.
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const heading = (
    <>
      <SplitText
        className="text-vw-[10] sm:text-vw-[6] lg:text-vw-[3.5] leading-[1.02]"
        id="community-title"
        lines={[
          <>
            Built with{' '}
            <span className="inline-flex translate-y-[0.08em] align-baseline">
              {communityTiles.slice(0, 3).map((tile) => (
                <img
                  alt=""
                  className="border-cream -ml-[0.18em] h-[0.85em] w-[0.62em] rounded-[3px] border-2 object-cover first:ml-0"
                  key={tile.name}
                  src={tile.image}
                />
              ))}
            </span>
          </>,
          'families & caregivers',
          'across the Northeast',
        ]}
      />
      <FadeIn
        className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.85rem]"
        delay={0.2}
      >
        <span className="inline-flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="bg-sage absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
            <span className="bg-sage relative inline-flex h-2 w-2 rounded-full" />
          </span>
          Now piloting in CT · MA · NY
        </span>
        <Link
          className="group -my-2.5 inline-flex items-center gap-1.5 py-2.5 underline underline-offset-4"
          to="/caregivers/join"
        >
          <ArrowGlyph />
          Join the pilot
        </Link>
      </FadeIn>
    </>
  )

  return (
    <section aria-labelledby="community-title" className="px-4">
      {isDesktop ? (
        <ScatteredLayout heading={heading} />
      ) : (
        <GridLayout heading={heading} />
      )}
    </section>
  )
}
