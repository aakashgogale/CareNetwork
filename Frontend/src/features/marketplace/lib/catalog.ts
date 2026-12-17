import type {
  Location,
  ServiceSlug,
  StateCode,
} from '@/features/marketplace/api/types'
import { careServices, type CareService } from '@/shared/constants/services'

export const serviceSlugs: readonly ServiceSlug[] = [
  'child-care',
  'senior-care',
  'adult-care',
  'housekeeping',
  'pet-care',
  'tutoring',
]

export const isServiceSlug = (value: unknown): value is ServiceSlug =>
  typeof value === 'string' &&
  (serviceSlugs as readonly string[]).includes(value)

const servicesBySlug = new Map(
  careServices.map((service) => [service.slug, service]),
)

/** Marketing metadata (title, tone, icon, imagery) for a service. */
export function getService(slug: ServiceSlug): CareService {
  const service = servicesBySlug.get(slug)
  if (!service) throw new Error(`Unknown service "${slug}"`)
  return service
}

/** CareNetwork's suggested hourly band per service; rates are kept inside it. */
export const rateBands: Record<
  ServiceSlug,
  readonly [min: number, max: number]
> = {
  'child-care': [18, 26],
  'senior-care': [20, 28],
  'adult-care': [20, 28],
  housekeeping: [20, 30],
  'pet-care': [16, 24],
  tutoring: [25, 45],
}

/**
 * Words people actually type, mapped to the service they mean. Used both to
 * index providers for full-text search and to suggest a service filter.
 */
export const serviceSynonyms: Record<ServiceSlug, readonly string[]> = {
  'child-care': [
    'child care',
    'childcare',
    'babysitting',
    'babysitter',
    'sitter',
    'nanny',
    'nannies',
    'daycare',
    'after school',
    'kids',
    'infant',
    'toddler',
  ],
  'senior-care': [
    'senior care',
    'elderly care',
    'elder care',
    'eldercare',
    'aging parent',
    'companion',
    'companionship',
    'home care',
    'dementia',
    'grandparent',
  ],
  'adult-care': [
    'adult care',
    'special needs',
    'disability',
    'respite',
    'personal care',
    'daily assistance',
  ],
  housekeeping: [
    'housekeeping',
    'housekeeper',
    'cleaning',
    'cleaner',
    'laundry',
    'errands',
    'meal prep',
  ],
  'pet-care': [
    'pet care',
    'pet sitting',
    'pet sitter',
    'dog walking',
    'dog walker',
    'dog',
    'cat',
    'pets',
  ],
  tutoring: [
    'tutoring',
    'tutor',
    'homework help',
    'math',
    'reading',
    'test prep',
    'sat',
    'science',
  ],
}

/** Shortcuts shown before the user types anything. */
export const popularSearches: readonly {
  label: string
  service: ServiceSlug
}[] = [
  { label: 'Babysitting', service: 'child-care' },
  { label: 'Elderly care', service: 'senior-care' },
  { label: 'Nannies', service: 'child-care' },
  { label: 'Dog walking', service: 'pet-care' },
  { label: 'Respite care', service: 'adult-care' },
  { label: 'Math tutoring', service: 'tutoring' },
]

export const pilotCities: readonly Location[] = [
  { city: 'Hartford', state: 'CT', zip: '06103' },
  { city: 'West Hartford', state: 'CT', zip: '06107' },
  { city: 'New Haven', state: 'CT', zip: '06511' },
  { city: 'Stamford', state: 'CT', zip: '06901' },
  { city: 'Glastonbury', state: 'CT', zip: '06033' },
  { city: 'Windsor', state: 'CT', zip: '06095' },
  { city: 'Springfield', state: 'MA', zip: '01103' },
  { city: 'Worcester', state: 'MA', zip: '01608' },
  { city: 'Boston', state: 'MA', zip: '02116' },
  { city: 'Albany', state: 'NY', zip: '12207' },
  { city: 'Yonkers', state: 'NY', zip: '10701' },
  { city: 'White Plains', state: 'NY', zip: '10601' },
]

export const stateNames: Record<StateCode, string> = {
  CT: 'Connecticut',
  MA: 'Massachusetts',
  NY: 'New York',
}

export function findCity(name: string): Location | undefined {
  const needle = name.trim().toLowerCase()
  return pilotCities.find((city) => city.city.toLowerCase() === needle)
}
