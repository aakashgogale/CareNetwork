/**
 * SIMULATED DATA. Every person, review and booking below is fictional and
 * exists only to make the demo explorable. Photos are Unsplash stock portraits.
 *
 * The seed is deterministic (seeded PRNG), and bookings are placed relative to
 * the day the demo is first opened so the dashboard always looks current.
 */
import type {
  Booking,
  BookingEvent,
  BookingStatus,
  Customer,
  HourRange,
  Provider,
  Review,
  ServiceOffering,
  ServiceSlug,
  VerificationKind,
  Weekday,
  WeeklyAvailability,
} from '@/features/marketplace/api/types'
import { pilotCities } from '@/features/marketplace/lib/catalog'
import {
  addDays,
  startOfToday,
  toDateKey,
  weekdayOf,
} from '@/features/marketplace/lib/dates'
import { createRandom, hashString } from '@/features/marketplace/lib/random'

export const DATABASE_VERSION = 1

export type Database = {
  version: typeof DATABASE_VERSION
  seededAt: string
  providers: Provider[]
  customers: Customer[]
  reviews: Review[]
  bookings: Booking[]
  /** Monotonic counter for ids and booking references. */
  sequence: number
}

const portrait = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces&w=640&h=800&q=80`

// ─── Weekly schedules ────────────────────────────────────────────────────

function schedule(
  blocks: [days: Weekday[], range: HourRange][],
): WeeklyAvailability {
  const weekly: WeeklyAvailability = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  }
  for (const [days, range] of blocks)
    for (const day of days) weekly[day] = [...weekly[day], range]
  return weekly
}

const MON_FRI: Weekday[] = [1, 2, 3, 4, 5]
const WEEKEND: Weekday[] = [0, 6]

// ─── Providers ───────────────────────────────────────────────────────────

type ProviderSeed = {
  id: string
  name: string
  photo: string
  city: string
  headline: string
  bio: string
  services: ServiceOffering[]
  yearsExperience: number
  languages: string[]
  checks: VerificationKind[]
  availability: WeeklyAvailability
  responseHours: number
  repeatFamilies: number
  joined: string
}

const offer = (
  service: ServiceSlug,
  rate: number,
  ...skills: string[]
): ServiceOffering => ({
  service,
  rate,
  skills,
})

const providerSeeds: ProviderSeed[] = [
  {
    id: 'maria-l',
    name: 'Maria L.',
    photo: '1580489944761-15a19d654956',
    city: 'West Hartford',
    headline: 'Bilingual nanny',
    bio: 'I’ve cared for children from newborns to ten-year-olds for nine years, most recently as a full-time nanny for two West Hartford families. I keep days calm and structured, with lots of outdoor play, reading and simple Spanish games. Parents get a short note at the end of every day.',
    services: [
      offer(
        'child-care',
        24,
        'Infant care',
        'Bilingual (Spanish)',
        'Sleep routines',
        'Meal prep for kids',
      ),
    ],
    yearsExperience: 9,
    languages: ['English', 'Spanish'],
    checks: ['background', 'identity', 'cpr', 'references'],
    availability: schedule([[MON_FRI, [7, 18]]]),
    responseHours: 1,
    repeatFamilies: 14,
    joined: '2023-03-14',
  },
  {
    id: 'danielle-r',
    name: 'Danielle R.',
    photo: '1573497019940-1c28c88b4f3e',
    city: 'Glastonbury',
    headline: 'Senior companion & caregiver',
    bio: 'Twelve years supporting older adults at home, including clients living with early-stage dementia. I help with medication reminders, light meals, appointments and, just as important, good conversation. I communicate closely with adult children who live out of town.',
    services: [
      offer(
        'senior-care',
        26,
        'Dementia care',
        'Medication reminders',
        'Rides to appointments',
      ),
      offer('adult-care', 25, 'Respite support', 'Personal care'),
    ],
    yearsExperience: 12,
    languages: ['English'],
    checks: ['background', 'identity', 'cpr'],
    availability: schedule([
      [MON_FRI, [9, 17]],
      [[6], [9, 13]],
    ]),
    responseHours: 2,
    repeatFamilies: 9,
    joined: '2023-01-09',
  },
  {
    id: 'aisha-k',
    name: 'Aisha K.',
    photo: '1531123897727-8f129e1688ce',
    city: 'Windsor',
    headline: 'Math & science tutor',
    bio: 'Chemical engineering graduate who loves making algebra and chemistry click. I tutor middle and high schoolers, run SAT math prep, and help younger kids with homework after school. Sessions end with a quick progress summary for parents.',
    services: [
      offer('tutoring', 38, 'Algebra', 'Chemistry', 'SAT math'),
      offer('child-care', 22, 'Homework help', 'School pickup'),
    ],
    yearsExperience: 6,
    languages: ['English', 'Arabic'],
    checks: ['background', 'identity', 'references'],
    availability: schedule([
      [MON_FRI, [15, 20]],
      [[0], [10, 16]],
    ]),
    responseHours: 3,
    repeatFamilies: 11,
    joined: '2023-08-21',
  },
  {
    id: 'hannah-p',
    name: 'Hannah P.',
    photo: '1438761681033-6461ffad8d80',
    city: 'Springfield',
    headline: 'Pet sitter & dog walker',
    bio: 'Vet-tech student and lifelong animal person. I walk dogs of every energy level, do drop-in visits for cats, and am comfortable giving oral medication. You’ll get photos and a short report after every visit.',
    services: [
      offer(
        'pet-care',
        20,
        'Dog walking',
        'Cat care',
        'Pet medication',
        'Drop-in visits',
      ),
    ],
    yearsExperience: 5,
    languages: ['English'],
    checks: ['background', 'identity'],
    availability: schedule([
      [
        [1, 2, 3, 4, 5, 6],
        [7, 15],
      ],
    ]),
    responseHours: 1,
    repeatFamilies: 18,
    joined: '2024-02-02',
  },
  {
    id: 'grace-t',
    name: 'Grace T.',
    photo: '1494790108377-be9c29b29330',
    city: 'Albany',
    headline: 'Evening & weekend babysitter',
    bio: 'Early-childhood education student and the oldest of five, so bedtime routines are second nature. I’m CPR certified and happy with toddlers through tweens. Date nights, weekend afternoons and last-minute help.',
    services: [
      offer('child-care', 20, 'Date nights', 'Toddlers', 'Bedtime routines'),
    ],
    yearsExperience: 4,
    languages: ['English'],
    checks: ['background', 'cpr'],
    availability: schedule([
      [MON_FRI, [16, 22]],
      [WEEKEND, [9, 22]],
    ]),
    responseHours: 2,
    repeatFamilies: 7,
    joined: '2024-05-17',
  },
  {
    id: 'mei-s',
    name: 'Mei S.',
    photo: '1534528741775-53994a69daeb',
    city: 'New Haven',
    headline: 'Housekeeper & home organizer',
    bio: 'Ten years keeping busy households running. Weekly cleans, deep cleans, laundry and ironing, plus simple meal prep. I bring my own eco-friendly supplies on request and work from a checklist we agree on together.',
    services: [
      offer(
        'housekeeping',
        26,
        'Deep cleaning',
        'Laundry & ironing',
        'Meal prep',
        'Organizing',
      ),
    ],
    yearsExperience: 10,
    languages: ['English', 'Mandarin'],
    checks: ['background', 'identity', 'references'],
    availability: schedule([[MON_FRI, [8, 16]]]),
    responseHours: 4,
    repeatFamilies: 12,
    joined: '2023-06-30',
  },
  {
    id: 'priya-n',
    name: 'Priya N.',
    photo: '1488426862026-3ee34a7d66df',
    city: 'Hartford',
    headline: 'Nanny & newborn specialist',
    bio: 'Former maternity-ward assistant, now a full-time nanny. I specialize in the first year: feeding schedules, gentle sleep routines and tummy time. I also cook simple, healthy meals for little ones.',
    services: [
      offer(
        'child-care',
        25,
        'Newborn care',
        'Sleep routines',
        'Meal prep for kids',
      ),
    ],
    yearsExperience: 8,
    languages: ['English', 'Hindi'],
    checks: ['background', 'identity', 'cpr', 'references'],
    availability: schedule([[MON_FRI, [7, 17]]]),
    responseHours: 2,
    repeatFamilies: 10,
    joined: '2023-04-11',
  },
  {
    id: 'jasmine-w',
    name: 'Jasmine W.',
    photo: '1611432579699-484f7990b127',
    city: 'New Haven',
    headline: 'After-school sitter & reading tutor',
    bio: 'Elementary education major at a local university. I do school pickup, snacks, homework and a lot of arts and crafts. I also tutor early readers using phonics games kids actually enjoy.',
    services: [
      offer(
        'child-care',
        21,
        'School pickup',
        'Homework help',
        'Arts & crafts',
      ),
      offer('tutoring', 27, 'Reading', 'Elementary math'),
    ],
    yearsExperience: 3,
    languages: ['English'],
    checks: ['background', 'cpr'],
    availability: schedule([[MON_FRI, [14, 20]]]),
    responseHours: 1,
    repeatFamilies: 6,
    joined: '2024-08-26',
  },
  {
    id: 'lina-c',
    name: 'Lina C.',
    photo: '1548142813-c348350df52b',
    city: 'Stamford',
    headline: 'Babysitter & pet sitter',
    bio: 'Swim instructor in the summer and a babysitter all year. Experienced with twins and big families, and happy to look after the dog too. I keep kids active and off screens.',
    services: [
      offer('child-care', 23, 'Date nights', 'Twins', 'Swim lessons'),
      offer('pet-care', 18, 'Dog walking', 'Overnight pet sitting'),
    ],
    yearsExperience: 5,
    languages: ['English', 'Cantonese'],
    checks: ['background', 'identity'],
    availability: schedule([
      [
        [2, 3, 4, 5],
        [15, 22],
      ],
      [[6], [10, 22]],
    ]),
    responseHours: 3,
    repeatFamilies: 8,
    joined: '2023-11-03',
  },
  {
    id: 'emily-b',
    name: 'Emily B.',
    photo: '1546961329-78bef0414d7c',
    city: 'Worcester',
    headline: 'Toddler nanny',
    bio: 'Six years with toddlers and preschoolers. Potty training, outdoor adventures and a predictable daily rhythm. I’m comfortable with food allergies and keep a shared log of naps, meals and milestones.',
    services: [
      offer('child-care', 22, 'Toddlers', 'Potty training', 'Food allergies'),
    ],
    yearsExperience: 6,
    languages: ['English'],
    checks: ['background', 'identity', 'cpr'],
    availability: schedule([[MON_FRI, [7, 18]]]),
    responseHours: 2,
    repeatFamilies: 9,
    joined: '2023-09-18',
  },
  {
    id: 'linda-h',
    name: 'Linda H.',
    photo: '1508214751196-bcfd4ca60f91',
    city: 'Hartford',
    headline: 'Senior care companion',
    bio: 'Fifteen years helping older adults stay independent at home. Companionship, light housekeeping, meal preparation and safe help moving around. I’m patient, punctual and keep families in the loop.',
    services: [
      offer(
        'senior-care',
        25,
        'Companionship',
        'Mobility support',
        'Light meal prep',
      ),
      offer('housekeeping', 22, 'Light housekeeping', 'Laundry'),
    ],
    yearsExperience: 15,
    languages: ['English'],
    checks: ['background', 'identity', 'cpr', 'references'],
    availability: schedule([
      [
        [1, 2, 3, 4, 5, 6],
        [8, 16],
      ],
    ]),
    responseHours: 2,
    repeatFamilies: 13,
    joined: '2022-11-28',
  },
  {
    id: 'marcus-j',
    name: 'Marcus J.',
    photo: '1531427186611-ecfd6d936c79',
    city: 'Boston',
    headline: 'Home health aide',
    bio: 'Certified home health aide with seven years of experience, including post-hospital recovery and safe transfers. Strong with clients who need hands-on personal care, and calm under pressure.',
    services: [
      offer(
        'senior-care',
        28,
        'Personal care',
        'Mobility & transfers',
        'Post-hospital support',
      ),
      offer('adult-care', 28, 'Personal care', 'Daily living help'),
    ],
    yearsExperience: 7,
    languages: ['English', 'Haitian Creole'],
    checks: ['background', 'identity', 'cpr'],
    availability: schedule([[MON_FRI, [7, 19]]]),
    responseHours: 3,
    repeatFamilies: 8,
    joined: '2023-07-07',
  },
  {
    id: 'rosa-m',
    name: 'Rosa M.',
    photo: '1567532939604-b6b5b0db2604',
    city: 'White Plains',
    headline: 'Spanish-speaking senior companion',
    bio: 'I’ve cared for my own grandparents and for local families for eleven years. Errands, cooking, company on walks and reminders, all in English or Spanish. Families tell me their parents look forward to my visits.',
    services: [
      offer('senior-care', 24, 'Companionship', 'Errands', 'Spanish-speaking'),
      offer('housekeeping', 23, 'Cooking', 'Light housekeeping'),
    ],
    yearsExperience: 11,
    languages: ['English', 'Spanish'],
    checks: ['background', 'references'],
    availability: schedule([[MON_FRI, [9, 17]]]),
    responseHours: 4,
    repeatFamilies: 10,
    joined: '2023-02-20',
  },
  {
    id: 'robert-k',
    name: 'Robert K.',
    photo: '1472099645785-5658abf4ff4e',
    city: 'Springfield',
    headline: 'Senior companion & driver',
    bio: 'Retired high-school history teacher. I drive clients to appointments and the store, play a mean game of chess, and enjoy long conversations. Especially good company for veterans.',
    services: [
      offer(
        'senior-care',
        22,
        'Rides to appointments',
        'Companionship',
        'Veterans',
      ),
    ],
    yearsExperience: 4,
    languages: ['English'],
    checks: ['background', 'identity'],
    availability: schedule([
      [
        [1, 3, 5],
        [9, 15],
      ],
      [[6], [10, 14]],
    ]),
    responseHours: 5,
    repeatFamilies: 5,
    joined: '2024-03-12',
  },
  {
    id: 'andre-t',
    name: 'Andre T.',
    photo: '1566492031773-4f4e44671857',
    city: 'Yonkers',
    headline: 'Adult care & respite support',
    bio: 'Six years supporting adults with autism and developmental disabilities. I focus on independence: community outings, routines and life skills. I also offer respite care so family caregivers can recharge.',
    services: [
      offer(
        'adult-care',
        26,
        'Autism support',
        'Community outings',
        'Respite care',
      ),
      offer('senior-care', 25, 'Companionship'),
    ],
    yearsExperience: 6,
    languages: ['English'],
    checks: ['background', 'cpr', 'references'],
    availability: schedule([
      [
        [1, 2, 3, 4, 5, 6],
        [10, 20],
      ],
    ]),
    responseHours: 2,
    repeatFamilies: 7,
    joined: '2023-10-05',
  },
  {
    id: 'nadia-f',
    name: 'Nadia F.',
    photo: '1607746882042-944635dfe10e',
    city: 'New Haven',
    headline: 'Weekend respite caregiver',
    bio: 'Licensed practical nurse during the week and a respite caregiver on long weekends. Personal care, medication support and overnight help, so family caregivers can take a real break.',
    services: [
      offer(
        'adult-care',
        24,
        'Respite care',
        'Personal care',
        'Overnight support',
      ),
      offer('senior-care', 25, 'Medication support', 'Dementia care'),
    ],
    yearsExperience: 9,
    languages: ['English', 'French'],
    checks: ['background', 'identity', 'cpr'],
    availability: schedule([
      [
        [0, 4, 5, 6],
        [8, 22],
      ],
    ]),
    responseHours: 3,
    repeatFamilies: 6,
    joined: '2024-01-15',
  },
  {
    id: 'james-o',
    name: 'James O.',
    photo: '1507003211169-0a1dd7228f2d',
    city: 'Stamford',
    headline: 'Disability support worker',
    bio: 'Eight years as a direct support professional. Mobility support, job coaching and daily living skills, always led by what the person I support wants to achieve. Upbeat, reliable and a great listener.',
    services: [
      offer(
        'adult-care',
        27,
        'Mobility support',
        'Job coaching',
        'Daily living skills',
      ),
    ],
    yearsExperience: 8,
    languages: ['English', 'Tagalog'],
    checks: ['background', 'identity', 'references'],
    availability: schedule([[MON_FRI, [8, 18]]]),
    responseHours: 2,
    repeatFamilies: 6,
    joined: '2023-05-22',
  },
  {
    id: 'olivia-g',
    name: 'Olivia G.',
    photo: '1544005313-94ddf0286df2',
    city: 'Worcester',
    headline: 'Eco-friendly house cleaner',
    bio: 'Plant-based supplies, a detailed checklist and a sparkling result. Weekly or biweekly cleans, move-out cleans and closet organizing. Pet-friendly households welcome.',
    services: [
      offer(
        'housekeeping',
        24,
        'Eco-friendly cleaning',
        'Move-out cleans',
        'Organizing',
      ),
    ],
    yearsExperience: 5,
    languages: ['English'],
    checks: ['background', 'references'],
    availability: schedule([
      [
        [1, 2, 3, 4, 5, 6],
        [8, 16],
      ],
    ]),
    responseHours: 4,
    repeatFamilies: 11,
    joined: '2023-12-01',
  },
  {
    id: 'carmen-d',
    name: 'Carmen D.',
    photo: '1502685104226-ee32379fefbe',
    city: 'Hartford',
    headline: 'Household manager',
    bio: 'I keep family homes running: laundry, grocery runs, errands, meal prep and after-school coverage when needed. Twelve years with busy, two-career households.',
    services: [
      offer('housekeeping', 28, 'Laundry', 'Grocery & errands', 'Meal prep'),
      offer('child-care', 22, 'After-school care', 'School pickup'),
    ],
    yearsExperience: 12,
    languages: ['English', 'Spanish'],
    checks: ['background', 'identity', 'references'],
    availability: schedule([[MON_FRI, [9, 17]]]),
    responseHours: 3,
    repeatFamilies: 9,
    joined: '2023-03-29',
  },
  {
    id: 'tyler-b',
    name: 'Tyler B.',
    photo: '1564564321837-a57b7070ac4f',
    city: 'Boston',
    headline: 'Dog walker & puppy trainer',
    bio: 'Small-group and solo walks around the South End and Back Bay. Positive-reinforcement puppy training, and a running buddy for high-energy dogs. GPS-tracked walks with photo updates.',
    services: [
      offer('pet-care', 22, 'Group walks', 'Puppy training', 'Running buddy'),
    ],
    yearsExperience: 4,
    languages: ['English'],
    checks: ['background', 'identity'],
    availability: schedule([[MON_FRI, [7, 19]]]),
    responseHours: 1,
    repeatFamilies: 15,
    joined: '2024-04-08',
  },
  {
    id: 'kevin-l',
    name: 'Kevin L.',
    photo: '1542909168-82c3e7fdca5c',
    city: 'Albany',
    headline: 'Overnight pet sitter',
    bio: 'Overnight stays and evening visits for dogs, cats, rabbits and birds. Comfortable with medication and senior pets. I treat your home and routine like my own.',
    services: [
      offer(
        'pet-care',
        18,
        'Overnight pet sitting',
        'Cats & small animals',
        'Pet medication',
      ),
    ],
    yearsExperience: 3,
    languages: ['English'],
    checks: ['background'],
    availability: schedule([
      [MON_FRI, [17, 22]],
      [WEEKEND, [8, 22]],
    ]),
    responseHours: 2,
    repeatFamilies: 6,
    joined: '2024-06-19',
  },
  {
    id: 'chloe-a',
    name: 'Chloe A.',
    photo: '1487412720507-e7ab37603c6f',
    city: 'West Hartford',
    headline: 'Pet sitter & occasional babysitter',
    bio: 'Drop-in visits, walks and extra love for senior pets, plus evening babysitting for families I already sit for. CPR and pet first-aid certified.',
    services: [
      offer('pet-care', 21, 'Drop-in visits', 'Dog walking', 'Senior pets'),
      offer('child-care', 20, 'Date nights'),
    ],
    yearsExperience: 5,
    languages: ['English'],
    checks: ['background', 'identity', 'cpr'],
    availability: schedule([
      [MON_FRI, [8, 20]],
      [[6], [9, 17]],
    ]),
    responseHours: 2,
    repeatFamilies: 8,
    joined: '2023-10-24',
  },
  {
    id: 'daniel-p',
    name: 'Daniel P.',
    photo: '1557862921-37829c790f19',
    city: 'Hartford',
    headline: 'Math & SAT/ACT tutor',
    bio: 'Ten years tutoring calculus, physics and standardized tests. My students raise their SAT math score by 90 points on average. I build a plan around the test date and track every practice test.',
    services: [offer('tutoring', 42, 'Calculus', 'SAT/ACT prep', 'Physics')],
    yearsExperience: 10,
    languages: ['English'],
    checks: ['background', 'identity', 'references'],
    availability: schedule([
      [
        [1, 2, 3, 4],
        [15, 21],
      ],
      [[6], [9, 14]],
    ]),
    responseHours: 4,
    repeatFamilies: 12,
    joined: '2022-09-12',
  },
  {
    id: 'ethan-w',
    name: 'Ethan W.',
    photo: '1500648767791-00dcc994a43e',
    city: 'Boston',
    headline: 'Reading & writing tutor',
    bio: 'Former middle-school English teacher trained in structured literacy. I help struggling readers, including students with dyslexia, and coach high schoolers through essays and college applications.',
    services: [
      offer(
        'tutoring',
        35,
        'Reading intervention',
        'Essay writing',
        'Dyslexia support',
      ),
    ],
    yearsExperience: 7,
    languages: ['English'],
    checks: ['background', 'references'],
    availability: schedule([
      [
        [2, 3, 4, 5],
        [14, 20],
      ],
      [[0], [12, 17]],
    ]),
    responseHours: 3,
    repeatFamilies: 9,
    joined: '2023-06-06',
  },
]

const verificationLabels: Record<VerificationKind, string> = {
  background: 'Background check: county & national criminal search',
  identity: 'Government ID verified',
  cpr: 'CPR & First Aid certified',
  references: 'References checked',
}

// ─── Customers ───────────────────────────────────────────────────────────

/** The main family persona the demo signs in as. */
export const DEMO_FAMILY_ID = 'sarah-m'
export const DEMO_CAREGIVER_ID = 'maria-l'

const customers: Customer[] = [
  {
    id: 'sarah-m',
    name: 'Sarah M.',
    email: 'sarah.m@example.com',
    photo: portrait('1524504388940-b1c1722653e1'),
    city: 'Hartford',
    state: 'CT',
    zip: '06103',
    about:
      'Mom of two (Leo, 6 and Ava, 3), dog parent, and helping my dad stay independent at home.',
    careNeeds: ['child-care', 'senior-care', 'pet-care'],
    plan: 'premium',
    joinedAt: '2024-01-20',
  },
  {
    id: 'michael-t',
    name: 'Michael T.',
    email: 'michael.t@example.com',
    photo: portrait('1506794778202-cad84cf45f1d'),
    city: 'Boston',
    state: 'MA',
    zip: '02116',
    about:
      'Looking for weekday help for my mother, who is recovering from hip surgery.',
    careNeeds: ['senior-care'],
    plan: 'basic',
    joinedAt: '2024-06-02',
  },
  {
    id: 'ana-p',
    name: 'Ana P.',
    email: 'ana.p@example.com',
    photo: portrait('1619895862022-09114b41f16f'),
    city: 'Stamford',
    state: 'CT',
    zip: '06901',
    about:
      'Working parent of twins, always on the hunt for a reliable sitter and a great math tutor.',
    careNeeds: ['child-care', 'tutoring'],
    plan: 'premium',
    joinedAt: '2023-11-11',
  },
]

// ─── Reviews ─────────────────────────────────────────────────────────────

const reviewTemplates: Record<ServiceSlug, string[]> = {
  'child-care': [
    '{name} has been a blessing for our family. Our kids light up when they hear she’s coming, and we always get a thoughtful update at the end of the day.',
    'Punctual, warm and endlessly patient. {name} handled bedtime for our toddler better than we do!',
    'We booked {name} for a date night and came home to a tidy kitchen and two sleeping kids. Already booked again.',
    'Our daughter has severe allergies and {name} took every precaution seriously. Total peace of mind.',
    '{name} helped us through a tough transition back to work. Consistent, kind and great with routines.',
    'Creative activities, no screens, and happy kids. {name} is the real deal.',
  ],
  'senior-care': [
    '{name} visits my father three times a week. He looks forward to it, and I finally sleep at night knowing he’s okay.',
    'Compassionate and professional. {name} noticed my mom wasn’t eating well and let us know right away.',
    'Reliable rides to every appointment, and {name} always sends me notes from the doctor visit.',
    '{name} treats my grandmother with such dignity. She calls her “my friend”, not her caregiver.',
    'Patient with dementia-related confusion and great at gentle redirection. Highly recommend {name}.',
  ],
  'adult-care': [
    '{name} gave our family the first real weekend off in two years. Our son was happy and safe the whole time.',
    'Focused on independence, not just supervision. Our brother has made real progress with {name}.',
    'Respectful, calm and well trained. {name} handled personal care with complete professionalism.',
    'Community outings with {name} are the highlight of our daughter’s week.',
  ],
  housekeeping: [
    'Our house has never been this clean. {name} notices everything and follows the checklist perfectly.',
    '{name} took laundry and meal prep off my plate. It has honestly changed our weeknights.',
    'Trustworthy and thorough. We give {name} a key and never worry.',
    'Great with our pets and uses the eco-friendly products we asked for. Thank you, {name}!',
  ],
  'pet-care': [
    '{name} sends the cutest photo updates. Our dog practically drags us to the door when {name} arrives.',
    'Gave our senior cat her medication twice a day while we were away. Everything went perfectly.',
    'Reliable midday walks, even in a snowstorm. {name} is the best.',
    'Our anxious rescue warmed up to {name} on the first visit. That says it all.',
  ],
  tutoring: [
    'Our son went from a C to an A- in algebra in one semester. {name} explains things so clearly.',
    '{name} made reading fun for our daughter again. Her confidence has soared.',
    'Structured SAT prep with a clear plan. {name} kept our junior on track and motivated.',
    'Patient, prepared, and great at finding the gaps. Worth every penny.',
  ],
}

const lukewarm = [
  'Good overall. {name} was a few minutes late once, but communicated well and the kids were happy.',
  'Solid experience. A little quiet at first, but {name} warmed up and did a nice job.',
]

const reviewerNames = [
  'Jennifer S.',
  'David K.',
  'Monica R.',
  'Chris P.',
  'Lauren B.',
  'Tom W.',
  'Nicole H.',
  'Brian C.',
  'Rachel G.',
  'Kevin M.',
  'Samantha L.',
  'Omar F.',
  'Julia N.',
  'Patrick D.',
  'Elena V.',
  'Marcus A.',
  'Heather T.',
  'Steven Y.',
  'Amanda J.',
  'Luis E.',
  'Kristen O.',
  'Daniel Z.',
  'Megan Q.',
  'Ryan I.',
]

function generateReviews(provider: ProviderSeed, now: Date): Review[] {
  const random = createRandom(hashString(provider.id))
  const count =
    4 +
    Math.min(10, Math.round(provider.repeatFamilies * 0.6)) +
    random.int(0, 3)
  const first = provider.name.split(' ')[0] ?? provider.name
  const nearby = pilotCities.filter(
    (city) => city.state === stateOf(provider.city),
  )

  return Array.from({ length: count }, (_, index) => {
    const offering = provider.services[index % provider.services.length]!
    const roll = random.next()
    const rating = roll < 0.74 ? 5 : roll < 0.95 ? 4 : 3
    const pool = rating === 3 ? lukewarm : reviewTemplates[offering.service]
    const daysAgo = 6 + Math.floor((index / count) * 520) + random.int(0, 20)
    return {
      id: `${provider.id}-r${index + 1}`,
      providerId: provider.id,
      authorName: random.pick(reviewerNames),
      authorCity: random.pick(nearby).city,
      service: offering.service,
      rating,
      text: random.pick(pool).replaceAll('{name}', first),
      createdAt: addDays(now, -daysAgo).toISOString(),
    }
  })
}

// ─── Assembly ────────────────────────────────────────────────────────────

const stateOf = (cityName: string) =>
  pilotCities.find((c) => c.city === cityName)?.state ?? 'CT'

function buildProvider(
  seed: ProviderSeed,
  reviews: Review[],
  now: Date,
): Provider {
  const location = pilotCities.find((city) => city.city === seed.city)
  if (!location) throw new Error(`Seed city "${seed.city}" is not a pilot city`)
  const random = createRandom(hashString(`${seed.id}:checks`))
  const own = reviews.filter((review) => review.providerId === seed.id)
  return {
    id: seed.id,
    name: seed.name,
    photo: portrait(seed.photo),
    ...location,
    headline: seed.headline,
    bio: seed.bio,
    services: seed.services,
    yearsExperience: seed.yearsExperience,
    languages: seed.languages,
    verifications: seed.checks.map((kind) => ({
      kind,
      label: verificationLabels[kind],
      verifiedAt: toDateKey(addDays(now, -random.int(20, 300))),
    })),
    availability: seed.availability,
    responseHours: seed.responseHours,
    repeatFamilies: seed.repeatFamilies,
    joinedAt: seed.joined,
    ...ratingOf(own),
  }
}

export function ratingOf(
  reviews: readonly Review[],
): Pick<Provider, 'rating' | 'reviewCount'> {
  if (reviews.length === 0) return { rating: 0, reviewCount: 0 }
  const sum = reviews.reduce((total, review) => total + review.rating, 0)
  return {
    rating: Math.round((sum / reviews.length) * 100) / 100,
    reviewCount: reviews.length,
  }
}

/**
 * Finds the nearest day (searching forward or back from `offset` days) on
 * which the provider's schedule fits the visit, so seeded bookings are valid.
 */
function fittingDay(
  provider: Provider,
  offset: number,
  startHour: number,
  hours: number,
  direction: 1 | -1,
): string {
  const today = startOfToday()
  for (let step = 0; step < 14; step++) {
    const date = toDateKey(addDays(today, offset + step * direction))
    const fits = provider.availability[weekdayOf(date)].some(
      ([open, close]) => open <= startHour && startHour + hours <= close,
    )
    if (fits) return date
  }
  return toDateKey(addDays(today, offset))
}

type BookingSeed = {
  customerId: string
  providerId: string
  service: ServiceSlug
  offset: number
  startHour: number
  hours: number
  notes: string
  /** Status history; each step is [status, hours after the request]. */
  history: [BookingStatus, number][]
  requestedDaysAgo: number
}

const bookingSeeds: BookingSeed[] = [
  {
    customerId: 'sarah-m',
    providerId: 'maria-l',
    service: 'child-care',
    offset: 3,
    startHour: 14,
    hours: 4,
    notes:
      'Pickup from Bugbee Elementary at 3pm for Leo, then home for snacks and homework. Ava naps until 3:30.',
    history: [
      ['requested', 0],
      ['accepted', 1.5],
      ['confirmed', 20],
    ],
    requestedDaysAgo: 4,
  },
  {
    customerId: 'sarah-m',
    providerId: 'danielle-r',
    service: 'senior-care',
    offset: 6,
    startHour: 10,
    hours: 3,
    notes:
      'Visit with my dad (78): lunch together, medication reminder at noon, short walk if the weather is nice.',
    history: [['requested', 0]],
    requestedDaysAgo: 0,
  },
  {
    customerId: 'sarah-m',
    providerId: 'aisha-k',
    service: 'tutoring',
    offset: -5,
    startHour: 16,
    hours: 2,
    notes:
      'Help Leo with reading comprehension homework. He’s working on chapter books.',
    history: [
      ['requested', 0],
      ['accepted', 3],
      ['confirmed', 8],
      ['completed', 140],
    ],
    requestedDaysAgo: 11,
  },
  {
    customerId: 'sarah-m',
    providerId: 'hannah-p',
    service: 'pet-care',
    offset: -12,
    startHour: 9,
    hours: 2,
    notes:
      'Morning walk for Biscuit (golden retriever, very friendly, pulls a little).',
    history: [
      ['requested', 0],
      ['accepted', 1],
      ['confirmed', 4],
      ['completed', 200],
    ],
    requestedDaysAgo: 20,
  },
  {
    customerId: 'ana-p',
    providerId: 'maria-l',
    service: 'child-care',
    offset: 5,
    // Ends before Sarah's 2pm visit, in case both land on the same day.
    startHour: 8,
    hours: 5,
    notes:
      'Morning with our 4-year-old twins while daycare is closed. Lunch around noon, then quiet time.',
    history: [['requested', 0]],
    requestedDaysAgo: 0,
  },
  {
    customerId: 'michael-t',
    providerId: 'marcus-j',
    service: 'senior-care',
    offset: 2,
    startHour: 9,
    hours: 4,
    notes:
      'My mother is recovering from hip surgery. Help with showering, a light breakfast and her physical-therapy exercises.',
    history: [
      ['requested', 0],
      ['accepted', 2],
    ],
    requestedDaysAgo: 1,
  },
  {
    customerId: 'ana-p',
    providerId: 'lina-c',
    service: 'child-care',
    offset: -8,
    startHour: 18,
    hours: 4,
    notes: 'Date night, twins in bed by 8.',
    history: [
      ['requested', 0],
      ['declined', 5],
    ],
    requestedDaysAgo: 12,
  },
]

const historyBy: Record<BookingStatus, BookingEvent['by']> = {
  requested: 'customer',
  accepted: 'provider',
  confirmed: 'customer',
  completed: 'provider',
  declined: 'provider',
  cancelled: 'customer',
}

const historyNotes: Partial<Record<BookingStatus, string>> = {
  declined: 'Sorry, I’m already booked that evening.',
}

export function createSeed(now = new Date()): Database {
  const reviews = providerSeeds.flatMap((seed) => generateReviews(seed, now))
  const providers = providerSeeds.map((seed) =>
    buildProvider(seed, reviews, now),
  )
  const byId = new Map(providers.map((provider) => [provider.id, provider]))

  const bookings: Booking[] = bookingSeeds.map((seed, index) => {
    const provider = byId.get(seed.providerId)!
    const rate = provider.services.find(
      (offering) => offering.service === seed.service,
    )!.rate
    const requestedAt = new Date(
      now.getTime() - seed.requestedDaysAgo * 86_400_000 - 3 * 3_600_000,
    )
    const events: BookingEvent[] = seed.history.map(([status, afterHours]) => ({
      status,
      at: new Date(
        requestedAt.getTime() + afterHours * 3_600_000,
      ).toISOString(),
      by: historyBy[status],
      ...(historyNotes[status] ? { note: historyNotes[status] } : {}),
    }))
    const status = seed.history.at(-1)![0]
    return {
      id: `bk-${1001 + index}`,
      reference: `CN-${4810 + index * 7}`,
      customerId: seed.customerId,
      providerId: seed.providerId,
      service: seed.service,
      date: fittingDay(
        provider,
        seed.offset,
        seed.startHour,
        seed.hours,
        seed.offset < 0 ? -1 : 1,
      ),
      startHour: seed.startHour,
      hours: seed.hours,
      rate,
      total: rate * seed.hours,
      notes: seed.notes,
      status,
      events,
      createdAt: events[0]!.at,
      updatedAt: events.at(-1)!.at,
    }
  })

  // Sarah already reviewed her dog walker; her tutoring visit still awaits a review.
  const walk = bookings.find((booking) => booking.providerId === 'hannah-p')!
  const walkReview: Review = {
    id: 'rv-sarah-hannah',
    providerId: 'hannah-p',
    authorName: 'Sarah M.',
    authorCity: 'Hartford',
    bookingId: walk.id,
    customerId: 'sarah-m',
    service: 'pet-care',
    rating: 5,
    text: 'Biscuit came home tired and happy, and Hannah sent photos from the park. Booking her every week now!',
    createdAt: addDays(now, -11).toISOString(),
  }
  walk.reviewId = walkReview.id
  reviews.push(walkReview)
  const hannah = byId.get('hannah-p')!
  Object.assign(
    hannah,
    ratingOf(reviews.filter((review) => review.providerId === 'hannah-p')),
  )

  return {
    version: DATABASE_VERSION,
    seededAt: now.toISOString(),
    providers,
    customers,
    reviews,
    bookings,
    sequence: 100,
  }
}
