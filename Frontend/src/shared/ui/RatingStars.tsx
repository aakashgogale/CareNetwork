import { useState } from 'react'

const STAR =
  'M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95z'

function Star({ fill, size }: { fill: number; size: number }) {
  return (
    <span
      className="relative inline-block"
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 text-[#d9d4c7]"
        fill="currentColor"
        height={size}
        viewBox="0 0 24 24"
        width={size}
      >
        <path d={STAR} />
      </svg>
      <span
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${fill * 100}%` }}
      >
        <svg
          aria-hidden="true"
          className="text-ochre"
          fill="currentColor"
          height={size}
          viewBox="0 0 24 24"
          width={size}
        >
          <path d={STAR} />
        </svg>
      </span>
    </span>
  )
}

/** Read-only star rating with fractional fill. */
export function RatingStars({
  rating,
  size = 14,
  className = '',
}: {
  rating: number
  size?: number
  className?: string
}) {
  return (
    <span
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      className={`inline-flex gap-0.5 ${className}`}
      role="img"
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <Star
          fill={Math.max(0, Math.min(1, rating - index))}
          key={index}
          size={size}
        />
      ))}
    </span>
  )
}

const ratingWords = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent']

/** Accessible 1–5 star picker: a radio group with arrow-key support. */
export function RatingInput({
  value,
  onChange,
  name,
  invalid = false,
}: {
  value: number
  onChange: (value: number) => void
  name: string
  invalid?: boolean
}) {
  const [hovered, setHovered] = useState(0)
  const shown = hovered || value

  return (
    <div className="flex items-center gap-3">
      <div
        aria-invalid={invalid || undefined}
        aria-label="Rating"
        className="flex"
        onMouseLeave={() => setHovered(0)}
        role="radiogroup"
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <label
            className="has-[:focus-visible]:rounded-btn has-[:focus-visible]:outline-heading cursor-pointer p-1 transition-transform duration-200 hover:scale-110 has-[:focus-visible]:outline-2"
            key={star}
            onMouseEnter={() => setHovered(star)}
          >
            <input
              aria-label={`${star} star${star > 1 ? 's' : ''}, ${ratingWords[star]}`}
              checked={value === star}
              className="sr-only"
              name={name}
              onChange={() => onChange(star)}
              type="radio"
              value={star}
            />
            <Star fill={star <= shown ? 1 : 0} size={28} />
          </label>
        ))}
      </div>
      <span aria-hidden="true" className="text-body min-w-16 text-[0.9rem]">
        {ratingWords[shown]}
      </span>
    </div>
  )
}
