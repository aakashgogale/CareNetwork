import type { Tone } from '@/shared/constants/services'

/**
 * Literal class names per category tone. Kept as full strings so Tailwind's
 * scanner can see every class.
 */
export const toneClasses: Record<
  Tone,
  { solid: string; soft: string; text: string; hover: string }
> = {
  sage: {
    solid: 'bg-sage text-white',
    soft: 'bg-sage-soft',
    text: 'text-sage',
    hover: 'hover:bg-[#5a7150]',
  },
  clay: {
    solid: 'bg-clay text-white',
    soft: 'bg-clay-soft',
    text: 'text-clay',
    hover: 'hover:bg-[#b58764]',
  },
  teal: {
    solid: 'bg-teal text-white',
    soft: 'bg-teal-soft',
    text: 'text-teal',
    hover: 'hover:bg-[#4f818a]',
  },
  rust: {
    solid: 'bg-rust text-white',
    soft: 'bg-rust-soft',
    text: 'text-rust',
    hover: 'hover:bg-[#924a34]',
  },
  plum: {
    solid: 'bg-plum text-white',
    soft: 'bg-plum-soft',
    text: 'text-plum',
    hover: 'hover:bg-[#765a73]',
  },
  ochre: {
    solid: 'bg-ochre text-white',
    soft: 'bg-ochre-soft',
    text: 'text-ochre',
    hover: 'hover:bg-[#927636]',
  },
}
