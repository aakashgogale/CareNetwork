import type { ReactNode } from 'react'

/** Tiny uppercase mono label (section numbers, card meta, footer column titles). */
export function Subheading({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`font-mono text-[0.65rem] leading-[1.4] tracking-[0.08em] uppercase ${className}`}
    >
      {children}
    </span>
  )
}
