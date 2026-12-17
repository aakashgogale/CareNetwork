import { useState, type CSSProperties } from 'react'

import type { TimeOfDay, Weekday } from '@/features/marketplace/api/types'
import { timeOfDayLabels } from '@/features/marketplace/lib/availability'
import { pilotCities, stateNames } from '@/features/marketplace/lib/catalog'
import { weekOrder, weekdayShort } from '@/features/marketplace/lib/dates'
import type { SearchFilters } from '@/features/marketplace/lib/searchUrls'
import {
  ChoiceChip,
  GroupLabel,
  inputClasses,
  SelectChevron,
} from '@/shared/ui/Field'

const RATE_MIN = 15
const RATE_MAX = 50
const ratingOptions = [4, 4.5, 4.8] as const
const times: TimeOfDay[] = ['morning', 'afternoon', 'evening']
const states = ['CT', 'MA', 'NY'] as const

type FilterPanelProps = {
  filters: SearchFilters
  update: (patch: Partial<SearchFilters>) => void
}

/** The refinement controls, shared by the desktop sidebar and the mobile drawer. */
export function FilterPanel({ filters, update }: FilterPanelProps) {
  return (
    <div className="grid gap-7">
      <div>
        <GroupLabel>Location</GroupLabel>
        <div className="relative">
          <select
            aria-label="Location"
            className={`${inputClasses} appearance-none pr-9`}
            onChange={(event) =>
              update({ location: event.target.value || undefined })
            }
            value={filters.location ?? ''}
          >
            <option value="">All pilot cities</option>
            {states.map((state) => (
              <optgroup key={state} label={stateNames[state]}>
                <option value={state}>Anywhere in {state}</option>
                {pilotCities
                  .filter((city) => city.state === state)
                  .map((city) => (
                    <option key={city.city} value={city.city}>
                      {city.city}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <SelectChevron />
        </div>
      </div>

      <RateSlider
        key={filters.maxRate ?? 'any'}
        onCommit={(rate) =>
          update({ maxRate: rate >= RATE_MAX ? undefined : rate })
        }
        value={filters.maxRate ?? RATE_MAX}
      />

      <fieldset>
        <legend className="contents">
          <GroupLabel>Rating</GroupLabel>
        </legend>
        <div className="grid grid-cols-4 gap-1.5">
          <ChoiceChip
            className="justify-center px-0"
            onClick={() => update({ minRating: undefined })}
            selected={!filters.minRating}
          >
            Any
          </ChoiceChip>
          {ratingOptions.map((rating) => (
            <ChoiceChip
              className="justify-center px-0"
              key={rating}
              onClick={() =>
                update({
                  minRating: filters.minRating === rating ? undefined : rating,
                })
              }
              selected={filters.minRating === rating}
            >
              ★ {rating.toFixed(1)}+
            </ChoiceChip>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="contents">
          <GroupLabel>Available on</GroupLabel>
        </legend>
        <div className="grid grid-cols-4 gap-1.5">
          <ChoiceChip
            className="justify-center"
            onClick={() => update({ day: undefined })}
            selected={filters.day === undefined}
          >
            Any
          </ChoiceChip>
          {weekOrder.map((day: Weekday) => (
            <ChoiceChip
              className="justify-center"
              key={day}
              onClick={() =>
                update({ day: filters.day === day ? undefined : day })
              }
              selected={filters.day === day}
            >
              {weekdayShort[day]}
            </ChoiceChip>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="contents">
          <GroupLabel>Time of day</GroupLabel>
        </legend>
        <div className="flex flex-wrap gap-1.5">
          <ChoiceChip
            onClick={() => update({ time: undefined })}
            selected={!filters.time}
          >
            Any time
          </ChoiceChip>
          {times.map((time) => (
            <ChoiceChip
              key={time}
              onClick={() =>
                update({ time: filters.time === time ? undefined : time })
              }
              selected={filters.time === time}
            >
              {timeOfDayLabels[time]}
            </ChoiceChip>
          ))}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-start justify-between gap-4">
        <span>
          <span className="text-heading block text-[0.92rem]">
            Background checked only
          </span>
          <span className="text-body block text-[0.8rem]">
            Caregivers with a dated, completed check
          </span>
        </span>
        <input
          checked={filters.verified ?? false}
          className="peer sr-only"
          onChange={(event) =>
            update({ verified: event.target.checked || undefined })
          }
          type="checkbox"
        />
        <span
          aria-hidden="true"
          className="bg-stroke peer-checked:bg-sage peer-focus-visible:outline-heading relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors duration-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.16,1,0.3,1)] peer-checked:after:translate-x-4"
        />
      </label>
    </div>
  )
}

/**
 * Hourly-rate slider. It keeps its own value while dragging and commits on
 * release, so the URL (and the search request) updates once, not every pixel.
 */
function RateSlider({
  value,
  onCommit,
}: {
  value: number
  onCommit: (value: number) => void
}) {
  const [rate, setRate] = useState(value)
  const commit = () => rate !== value && onCommit(rate)
  const percent = ((rate - RATE_MIN) / (RATE_MAX - RATE_MIN)) * 100

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <GroupLabel>Hourly rate</GroupLabel>
        <span aria-hidden="true" className="text-heading text-[0.9rem]">
          {rate >= RATE_MAX ? 'Any price' : `Up to $${rate}/hr`}
        </span>
      </div>
      <input
        aria-label="Maximum hourly rate"
        aria-valuetext={
          rate >= RATE_MAX ? 'Any price' : `Up to ${rate} dollars per hour`
        }
        className="accent-charcoal [&::-moz-range-thumb]:bg-charcoal [&::-webkit-slider-thumb]:bg-charcoal h-6 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--color-charcoal)_var(--fill),var(--color-stroke)_var(--fill))] [&::-webkit-slider-thumb]:-mt-2 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md"
        max={RATE_MAX}
        min={RATE_MIN}
        onBlur={commit}
        onChange={(event) => setRate(Number(event.target.value))}
        onKeyUp={commit}
        onPointerUp={commit}
        step={1}
        style={{ '--fill': `${percent}%` } as CSSProperties}
        type="range"
        value={rate}
      />
      <div className="text-body/70 mt-1 flex justify-between font-mono text-[0.65rem]">
        <span>${RATE_MIN}</span>
        <span>${RATE_MAX}+</span>
      </div>
    </div>
  )
}
