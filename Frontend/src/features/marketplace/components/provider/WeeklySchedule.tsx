import type {
  TimeOfDay,
  WeeklyAvailability,
} from '@/features/marketplace/api/types'
import {
  dayparts,
  timeOfDayHours,
  timeOfDayLabels,
} from '@/features/marketplace/lib/availability'
import {
  formatHour,
  weekOrder,
  weekdayNames,
  weekdayShort,
} from '@/features/marketplace/lib/dates'
import { Icon } from '@/shared/components/Icon'

const times: TimeOfDay[] = ['morning', 'afternoon', 'evening']

/** Week × time-of-day grid showing when a caregiver usually works. */
export function WeeklySchedule({
  availability,
}: {
  availability: WeeklyAvailability
}) {
  return (
    <div className="no-scrollbar relative -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[30rem] border-separate border-spacing-1 text-[0.8rem]">
        <caption className="sr-only">Typical weekly availability</caption>
        <thead>
          <tr>
            <td />
            {weekOrder.map((day) => (
              <th
                className="text-body pb-1 font-mono text-[0.65rem] font-normal tracking-[0.08em] uppercase"
                key={day}
                scope="col"
              >
                <abbr className="no-underline" title={weekdayNames[day]}>
                  {weekdayShort[day]}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {times.map((time) => (
            <tr key={time}>
              <th
                className="text-body pr-2 text-left font-normal whitespace-nowrap"
                scope="row"
              >
                {timeOfDayLabels[time]}
                <span className="text-body/60 block text-[0.7rem]">
                  {formatHour(timeOfDayHours[time][0])}–
                  {formatHour(timeOfDayHours[time][1])}
                </span>
              </th>
              {weekOrder.map((day) => {
                const available = dayparts(availability, day)[time]
                return (
                  <td
                    className={`rounded-btn h-10 text-center ${available ? 'bg-sage-soft text-sage ring-sage/20 ring-1' : 'bg-cream-dark text-body/30'}`}
                    key={day}
                  >
                    {available ? (
                      <Icon className="mx-auto" name="check" size={16} />
                    ) : (
                      <span aria-hidden="true">–</span>
                    )}
                    <span className="sr-only">
                      {available ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
