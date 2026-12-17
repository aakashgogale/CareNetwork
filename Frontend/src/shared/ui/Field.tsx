import { useId, type ReactNode } from 'react'

import { Icon } from '@/shared/components/Icon'
import { Subheading } from '@/shared/ui/Subheading'

/** Shared look for text inputs, selects and textareas. */
export const inputClasses =
  'rounded-btn border-stroke text-heading placeholder:text-body/50 w-full border bg-white px-3.5 py-3 text-[0.95rem] leading-snug transition-[border-color,box-shadow] duration-200 outline-none hover:border-[#bdbdbd] focus:border-heading focus:shadow-[0_0_0_3px_rgba(34,34,34,0.08)] aria-[invalid=true]:border-rust disabled:opacity-50'

type FieldProps = {
  label: ReactNode
  hint?: ReactNode
  error?: string | null
  className?: string
  /** Render prop so the control gets the generated id and described-by ids. */
  children: (control: {
    id: string
    'aria-describedby'?: string
    'aria-invalid'?: boolean
  }) => ReactNode
}

/** Label + control + hint/error, wired up for screen readers. */
export function Field({
  label,
  hint,
  error,
  className = '',
  children,
}: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy =
    [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={`grid gap-1.5 ${className}`}>
      <label className="text-heading text-[0.85rem]" htmlFor={id}>
        {label}
      </label>
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && !error && (
        <p className="text-body/80 text-[0.8rem] leading-snug" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p
          className="text-rust flex items-center gap-1.5 text-[0.8rem]"
          id={errorId}
        >
          <Icon name="alert" size={13} />
          {error}
        </p>
      )}
    </div>
  )
}

/** Native select with the site's chevron. */
export function SelectChevron() {
  return (
    <Icon
      className="text-body pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
      name="chevronDown"
      size={16}
    />
  )
}

/** Pill-shaped toggle used for filters and multi-choice options. */
export function ChoiceChip({
  selected,
  children,
  onClick,
  className = '',
}: {
  selected: boolean
  children: ReactNode
  onClick: () => void
  className?: string
}) {
  return (
    <button
      aria-pressed={selected}
      className={`rounded-btn ease-out-expo inline-flex items-center gap-1.5 border px-3 py-2 text-[0.85rem] whitespace-nowrap transition-[background-color,border-color,color,scale] duration-300 active:scale-[0.97] ${
        selected
          ? 'bg-charcoal border-charcoal text-white'
          : 'border-stroke text-heading hover:border-heading bg-white'
      } ${className}`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}

/** Mono label above a group of controls. */
export function GroupLabel({ children }: { children: ReactNode }) {
  return <Subheading className="text-body mb-2.5 block">{children}</Subheading>
}
