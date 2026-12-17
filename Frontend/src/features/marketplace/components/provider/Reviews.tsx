import { useState } from 'react'

import type { Review } from '@/features/marketplace/api/types'
import { getService } from '@/features/marketplace/lib/catalog'
import { formatRelative } from '@/features/marketplace/lib/dates'
import { formatRating, pluralize } from '@/features/marketplace/lib/format'
import { Avatar, Skeleton } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import { RatingStars } from '@/shared/ui/RatingStars'
import { Subheading } from '@/shared/ui/Subheading'

export function RatingSummary({
  reviews,
  rating,
}: {
  reviews: Review[]
  rating: number
}) {
  const counts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((review) => review.rating === stars).length,
  }))

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr] sm:gap-10">
      <div>
        <p className="text-[3.5rem] leading-none tracking-tight">
          {reviews.length ? formatRating(rating) : '–'}
        </p>
        <RatingStars className="mt-2" rating={rating} size={16} />
        <Subheading className="text-body mt-2 block">
          {pluralize(reviews.length, 'review')}
        </Subheading>
      </div>
      <dl className="grid gap-1.5">
        {counts.map(({ stars, count }) => (
          <div
            className="grid grid-cols-[2.5rem_1fr_2rem] items-center gap-3 text-[0.82rem]"
            key={stars}
          >
            <dt className="text-body">{stars} star</dt>
            <dd className="bg-sand h-1.5 overflow-hidden rounded-full">
              <span
                className="bg-ochre block h-full rounded-full"
                style={{
                  width: `${reviews.length ? (count / reviews.length) * 100 : 0}%`,
                }}
              />
            </dd>
            <dd className="text-body text-right font-mono text-[0.72rem]">
              {count}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const PAGE = 4

export function ReviewList({ reviews }: { reviews: Review[] }) {
  const [visible, setVisible] = useState(PAGE)

  if (reviews.length === 0)
    return (
      <p className="text-body text-[0.95rem]">
        No reviews yet. Be the first family to book and review.
      </p>
    )

  return (
    <>
      <ul className="divide-stroke grid divide-y">
        {reviews.slice(0, visible).map((review) => (
          <li className="py-6 first:pt-0" key={review.id}>
            <div className="flex items-center gap-3">
              <Avatar name={review.authorName} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-[0.95rem]">
                  {review.authorName}{' '}
                  <span className="text-body">· {review.authorCity}</span>
                </p>
                <p className="text-body flex flex-wrap items-center gap-x-2 text-[0.8rem]">
                  <RatingStars rating={review.rating} size={12} />
                  <span>{getService(review.service).shortTitle}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={review.createdAt}>
                    {formatRelative(review.createdAt)}
                  </time>
                  {review.bookingId && (
                    <span className="text-sage">· Booked on CareNetwork</span>
                  )}
                </p>
              </div>
            </div>
            <p className="text-body mt-3 text-[0.95rem] leading-relaxed">
              {review.text}
            </p>
          </li>
        ))}
      </ul>
      {visible < reviews.length && (
        <Button
          className="mt-2"
          onClick={() => setVisible(visible + PAGE * 2)}
          variant="outline"
        >
          Show more reviews ({reviews.length - visible})
        </Button>
      )}
    </>
  )
}

export function ReviewsSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-6">
      {[0, 1, 2].map((index) => (
        <div className="grid gap-2" key={index}>
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      ))}
    </div>
  )
}
