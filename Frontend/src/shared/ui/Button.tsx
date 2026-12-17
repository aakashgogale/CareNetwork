import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Icon } from '@/shared/components/Icon'
import type { Tone } from '@/shared/constants/services'
import { toneClasses } from '@/shared/ui/tones'

type Variant = 'dark' | 'light' | 'tone'

type ButtonLinkProps = {
  to: string
  children: ReactNode
  variant?: Variant
  tone?: Tone
  arrow?: boolean
  className?: string
}

const variants: Record<Exclude<Variant, 'tone'>, string> = {
  dark: 'bg-charcoal text-white hover:bg-black',
  light: 'bg-white text-heading hover:bg-cream-dark',
}

/** Small, near-square solid button used throughout the site. */
export function ButtonLink({
  to,
  children,
  variant = 'dark',
  tone = 'sage',
  arrow = false,
  className = '',
}: ButtonLinkProps) {
  const color =
    variant === 'tone'
      ? `${toneClasses[tone].solid} ${toneClasses[tone].hover}`
      : variants[variant]

  return (
    <Link
      className={`group rounded-btn ease-out-expo inline-flex items-center justify-center gap-2 px-6 py-3 text-[0.95rem] leading-none whitespace-nowrap transition-[background-color,color,scale] duration-300 active:scale-[0.97] ${color} ${className}`}
      to={to}
    >
      {arrow && <ArrowGlyph />}
      <RollText>{children}</RollText>
    </Link>
  )
}

/**
 * Hover micro-interaction: the label rolls up and an identical copy rolls in
 * from below. Pure CSS transforms (no re-renders); looks unchanged at rest.
 * The clip extends a little above and below so descenders are never cut.
 */
export function RollText({ children }: { children: ReactNode }) {
  if (typeof children !== 'string') return <>{children}</>
  const roll =
    'block transition-transform duration-500 ease-out-expo motion-reduce:transition-none'
  return (
    <span className="relative inline-block [clip-path:inset(-0.25em_0)]">
      <span className={`${roll} group-hover:-translate-y-[1.5em]`}>
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`${roll} absolute inset-x-0 top-0 translate-y-[1.5em] group-hover:translate-y-0`}
      >
        {children}
      </span>
    </span>
  )
}

/** The hooked arrow that prefixes secondary links. */
export function ArrowGlyph({ className = '' }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex h-3.5 w-3.5 overflow-hidden ${className}`}
    >
      <Icon
        className="ease-out-expo absolute inset-0 transition-transform duration-500 group-hover:translate-x-full"
        name="cornerRight"
        size={14}
      />
      <Icon
        className="ease-out-expo absolute inset-0 -translate-x-full transition-transform duration-500 group-hover:translate-x-0"
        name="cornerRight"
        size={14}
      />
    </span>
  )
}

type ArrowLinkProps = {
  to: string
  children: ReactNode
  className?: string
  underline?: boolean
}

/** "↳ Learn more" style text link with an animated arrow and underline. */
export function ArrowLink({
  to,
  children,
  className = '',
  underline = false,
}: ArrowLinkProps) {
  return (
    <Link
      className={`group relative inline-flex items-center gap-2 text-[0.95rem] ${underline ? 'border-stroke w-full border-b pb-3' : '-my-2.5 py-2.5'} ${className}`}
      to={to}
    >
      <ArrowGlyph />
      <span className="relative">
        {children}
        {!underline && (
          <span className="ease-out-expo absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
        )}
      </span>
      {underline && (
        <span className="bg-heading ease-out-expo absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 transition-transform duration-700 group-hover:scale-x-100" />
      )}
    </Link>
  )
}
