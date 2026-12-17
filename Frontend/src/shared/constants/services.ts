export type CareServiceIcon =
  'child' | 'senior' | 'adult' | 'home' | 'paw' | 'book'

export type Tone = 'sage' | 'clay' | 'teal' | 'rust' | 'plum' | 'ochre'

export type CareService = {
  /** Category colour used for buttons and tints. */
  tone: Tone
  slug: string
  title: string
  shortTitle: string
  description: string
  /** One-line summary used on cards and in menus. */
  summary: string
  image: string
  imageAlt: string
  eyebrow: string
  bullets: string[]
  icon: CareServiceIcon
  /** CareNetwork's suggested local rate band, so caregivers don't set prices freely. */
  rateGuide: string
  popular?: boolean
}

const unsplash = (id: string, width = 1000) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`

export const careServices: CareService[] = [
  {
    slug: 'child-care',
    tone: 'sage',
    title: 'Child care',
    shortTitle: 'Child care',
    eyebrow: 'CARE THAT GROWS WITH YOUR FAMILY',
    summary: 'Babysitters, nannies, daycares and after-school care.',
    description:
      'Find babysitters, nannies, daycares and after-school help for your family’s schedule, from date nights to dependable ongoing care.',
    image: unsplash('1484665754804-74b091211472'),
    imageAlt: 'A parent lifting a laughing toddler into the air',
    bullets: ['Babysitting', 'Nannies', 'After-school care'],
    icon: 'child',
    rateGuide: '$18–$26/hr',
    popular: true,
  },
  {
    slug: 'senior-care',
    tone: 'clay',
    title: 'Senior care',
    shortTitle: 'Senior care',
    eyebrow: 'COMPASSIONATE SUPPORT AT HOME',
    summary: 'Companionship, daily living help and rides to appointments.',
    description:
      'Non-medical support for older adults: companionship, help with daily living, memory care support and transportation to doctor and hospital visits.',
    image: unsplash('1559234938-b60fff04894d'),
    imageAlt: 'An older couple walking arm in arm along a garden path',
    bullets: ['Companionship', 'Daily living help', 'Rides to appointments'],
    icon: 'senior',
    rateGuide: '$20–$28/hr',
  },
  {
    slug: 'adult-care',
    tone: 'teal',
    title: 'Adult care',
    shortTitle: 'Adult care',
    eyebrow: 'SUPPORT ON YOUR TERMS',
    summary: 'Non-medical assistance and respite for adults with disabilities.',
    description:
      'Non-medical assistance and respite support for adults with disabilities or other support needs, built around each person’s routines and goals.',
    image: unsplash('1508847154043-be5407fcaa5a'),
    imageAlt: 'A caregiver walking beside a person using a wheelchair',
    bullets: ['Daily assistance', 'Respite support', 'Community outings'],
    icon: 'adult',
    rateGuide: '$20–$28/hr',
  },
  {
    slug: 'housekeeping',
    tone: 'ochre',
    title: 'Housekeeping',
    shortTitle: 'Housekeeping',
    eyebrow: 'A LITTLE HELP GOES A LONG WAY',
    summary: 'Cleaning, laundry, errands and shopping for seniors and adults.',
    description:
      'Home cleaning, laundry and routine household help, plus errands and grocery shopping for seniors and adults who need an extra hand.',
    image: unsplash('1581578731548-c64695cc6952'),
    imageAlt: 'A housekeeper cleaning a bright window',
    bullets: ['Home cleaning', 'Laundry', 'Errands & shopping'],
    icon: 'home',
    rateGuide: '$20–$30/hr',
  },
  {
    slug: 'pet-care',
    tone: 'rust',
    title: 'Pet care',
    shortTitle: 'Pet care',
    eyebrow: 'BECAUSE THEY’RE FAMILY TOO',
    summary: 'Pet sitting, dog walking and related care.',
    description:
      'Pet sitters and dog walkers who treat your animals like their own, for daily walks, drop-in visits or care while you’re away.',
    image: unsplash('1548199973-03cce0bbc87b'),
    imageAlt: 'Two happy dogs running along a sunny path',
    bullets: ['Pet sitting', 'Dog walking', 'Drop-in visits'],
    icon: 'paw',
    rateGuide: '$16–$24/hr',
  },
  {
    slug: 'tutoring',
    tone: 'plum',
    title: 'Tutoring for children',
    shortTitle: 'Tutoring',
    eyebrow: 'CONFIDENCE, ONE LESSON AT A TIME',
    summary: 'Subject tutoring and homework support, managed by a parent.',
    description:
      'Subject tutoring and homework support for children, with a parent or guardian managing the family account and every conversation.',
    image: unsplash('1588072432836-e10032774350'),
    imageAlt: 'Children working on school projects at a shared table',
    bullets: ['Subject tutoring', 'Homework help', 'Test preparation'],
    icon: 'book',
    rateGuide: '$25–$45/hr',
  },
]
