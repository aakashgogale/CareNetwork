import { Link } from 'react-router-dom'

/** CareNetwork serif wordmark with a small heart mark. */
export function Logo({
  light = false,
  className = '',
}: {
  light?: boolean
  className?: string
}) {
  return (
    <Link
      aria-label="CareNetwork home"
      className={`font-logo inline-flex items-center gap-1.5 text-[1.35rem] leading-none tracking-[-0.03em] ${light ? 'text-white' : 'text-heading'} ${className}`}
      to="/"
    >
      <svg
        aria-hidden="true"
        className="h-[0.95em] w-[0.95em]"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M12 21s-8.5-4.9-8.5-11.1A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 8.5 3.3C20.5 16.1 12 21 12 21Z"
          fill="currentColor"
        />
        <path
          d="M6.5 12h3l1.4-2.6 2.2 5.2 1.4-2.6h3"
          stroke={light ? '#323232' : '#fffef8'}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
      CareNetwork
    </Link>
  )
}
