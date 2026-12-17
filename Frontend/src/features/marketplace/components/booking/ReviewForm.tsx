import { useId, useState, type FormEvent } from 'react'

import type { BookingDetails } from '@/features/marketplace/api/types'
import {
  errorMessage,
  useSubmitReview,
} from '@/features/marketplace/hooks/queries'
import { firstName } from '@/features/marketplace/lib/format'
import { Button } from '@/shared/ui/Button'
import { inputClasses } from '@/shared/ui/Field'
import { RatingInput } from '@/shared/ui/RatingStars'
import { toast } from '@/shared/ui/toast'

/** Post-visit review. Validates locally first, then defers to the API's rules. */
export function ReviewForm({ booking }: { booking: BookingDetails }) {
  const id = useId()
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [touched, setTouched] = useState(false)
  const submit = useSubmitReview()
  const name = firstName(booking.provider.name)

  const ratingError = touched && rating === 0 ? 'Choose a star rating.' : null
  const textError =
    touched && text.trim().length < 10 ? 'Write at least 10 characters.' : null

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (rating === 0 || text.trim().length < 10) return
    submit.mutate(
      { bookingId: booking.id, input: { rating, text } },
      {
        onSuccess: () =>
          toast.success(`Thanks! Your review of ${name} is live.`),
        onError: (error) => toast.error(errorMessage(error)),
      },
    )
  }

  return (
    <form className="grid gap-5" noValidate onSubmit={onSubmit}>
      <div>
        <p className="text-heading mb-1 text-[0.85rem]">
          How was your visit with {name}?
        </p>
        <RatingInput
          invalid={Boolean(ratingError)}
          name={`${id}-rating`}
          onChange={setRating}
          value={rating}
        />
        {ratingError && (
          <p className="text-rust mt-1 text-[0.8rem]">{ratingError}</p>
        )}
      </div>
      <div className="grid gap-1.5">
        <label className="text-heading text-[0.85rem]" htmlFor={`${id}-text`}>
          Your review
        </label>
        <textarea
          aria-describedby={`${id}-hint`}
          aria-invalid={textError ? true : undefined}
          className={`${inputClasses} min-h-28 resize-y`}
          id={`${id}-text`}
          maxLength={1000}
          onChange={(event) => setText(event.target.value)}
          placeholder={`What should other families know about ${name}?`}
          value={text}
        />
        <p
          className={`text-[0.8rem] ${textError ? 'text-rust' : 'text-body/80'}`}
          id={`${id}-hint`}
        >
          {textError ??
            `Shown on ${name}’s profile with your first name and city.`}
        </p>
      </div>
      <Button
        className="justify-self-start"
        loading={submit.isPending}
        type="submit"
      >
        Publish review
      </Button>
    </form>
  )
}
