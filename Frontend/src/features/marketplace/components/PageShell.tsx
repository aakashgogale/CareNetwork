import type { ReactNode } from 'react'

/** Page wrapper for marketplace screens: the homepage's cream canvas and widths. */
export function PageShell({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`gl bg-cream text-heading min-h-[70vh] pb-20 lg:pb-28 ${className}`}
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {children}
      </div>
    </div>
  )
}

/** Centered state for errors, empty lists and sign-in prompts. */
export function StateMessage({
  icon,
  title,
  children,
  actions,
}: {
  icon: ReactNode
  title: string
  children?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="rounded-card border-stroke mx-auto my-10 flex max-w-xl flex-col items-center border border-dashed bg-white/60 px-6 py-12 text-center">
      <span className="rounded-btn bg-sand text-heading mb-5 grid h-12 w-12 place-items-center">
        {icon}
      </span>
      <h2 className="text-[1.6rem] tracking-tight">{title}</h2>
      {children && (
        <div className="text-body mt-3 max-w-md text-[0.95rem] leading-relaxed">
          {children}
        </div>
      )}
      {actions && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {actions}
        </div>
      )}
    </div>
  )
}
