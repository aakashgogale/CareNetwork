import type { ReactNode } from 'react'

import type { BookingStatus } from '@/features/marketplace/api/types'
import { statusLabels } from '@/features/marketplace/lib/format'
import { Icon } from '@/shared/components/Icon'
import { Subheading } from '@/shared/ui/Subheading'

const statusStyles: Record<BookingStatus, string> = {
  requested: 'bg-ochre-soft text-[#7a6330]',
  accepted: 'bg-teal-soft text-[#3f6f77]',
  confirmed: 'bg-sage-soft text-[#4e6444] ring-1 ring-sage/25',
  completed: 'bg-charcoal text-white',
  declined: 'bg-rust-soft text-rust',
  cancelled: 'bg-rust-soft text-rust',
}

export function StatusPill({
  status,
  className = '',
}: {
  status: BookingStatus
  className?: string
}) {
  return (
    <span
      className={`rounded-btn inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[0.65rem] tracking-[0.08em] uppercase ${statusStyles[status]} ${className}`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current"
      />
      {statusLabels[status]}
    </span>
  )
}

export function VerifiedBadge({
  compact = false,
  className = '',
}: {
  compact?: boolean
  className?: string
}) {
  return (
    <span
      className={`rounded-btn text-sage inline-flex items-center gap-1 ${compact ? '' : 'bg-sage-soft px-2 py-1'} text-[0.78rem] ${className}`}
      title="Background check completed"
    >
      <Icon name="shield" size={14} />
      {compact ? (
        <span className="sr-only">Background checked</span>
      ) : (
        'Background checked'
      )}
    </span>
  )
}

/** Marks anything that only pretends to happen in this demo (payments, responses, data). */
export function SimulatedTag({
  children = 'Simulated',
  className = '',
}: {
  children?: ReactNode
  className?: string
}) {
  return (
    <span
      className={`rounded-btn inline-flex items-center gap-1 border border-dashed border-[#b9a46e] bg-[#fbf6e6] px-1.5 py-0.5 text-[#7a6330] ${className}`}
    >
      <Icon name="sparkles" size={11} />
      <Subheading className="text-[0.6rem]">{children}</Subheading>
    </span>
  )
}

/** Dashed panel holding demo-only controls, visually distinct from real UI. */
export function DemoBox({
  title,
  children,
  className = '',
}: {
  title: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      aria-label="Demo controls"
      className={`rounded-card border border-dashed border-[#c9b27a] bg-[#fdf9ec] p-4 ${className}`}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <SimulatedTag>Demo control</SimulatedTag>
        <span className="text-heading text-[0.9rem]">{title}</span>
      </div>
      {children}
    </section>
  )
}
