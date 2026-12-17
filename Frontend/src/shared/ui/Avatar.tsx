import { useState } from 'react'

import { initials } from '@/shared/utils/text'

const sizes = {
  xs: 'h-7 w-7 text-[0.6rem]',
  sm: 'h-10 w-10 text-[0.75rem]',
  md: 'h-14 w-14 text-[0.95rem]',
  lg: 'h-20 w-20 text-[1.2rem]',
} as const

/** Round portrait with an initials fallback when there's no photo (or it fails). */
export function Avatar({
  name,
  photo,
  size = 'sm',
  className = '',
}: {
  name: string
  photo?: string
  size?: keyof typeof sizes
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const base = `${sizes[size]} shrink-0 rounded-full ${className}`

  if (!photo || failed) {
    return (
      <span
        aria-hidden="true"
        className={`${base} bg-sand text-heading grid place-items-center font-mono tracking-wide`}
      >
        {initials(name)}
      </span>
    )
  }
  return (
    <img
      alt=""
      className={`${base} bg-sand object-cover`}
      loading="lazy"
      onError={() => setFailed(true)}
      src={photo}
    />
  )
}

/** Shimmering placeholder block for loading states. */
export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`rounded-btn bg-sand/80 block animate-pulse ${className}`}
    />
  )
}
