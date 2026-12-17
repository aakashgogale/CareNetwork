import type { IconName } from '@/shared/components/Icon'
import type { Tone } from '@/shared/constants/services'

/** Unsplash photos (free to use under the Unsplash License). */
const photo = (id: string, width = 1200, height?: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}${height ? `&h=${height}` : ''}&q=80`

export const hero = {
  image: photo('1609220136736-443140cffec6', 2200, 1400),
  imageAlt: 'A smiling father carrying his two young children outdoors',
  /** Background film (served from public/video). The photo above is its poster and fallback. */
  video: {
    src: `${import.meta.env.BASE_URL}video/carenetwork-home.mp4`,
    type: 'video/mp4',
  },
  title: ['We’re simplifying the', 'path to trusted care'],
  cta: { label: 'Find your caregiver', href: '/find-care/search' },
  promo: {
    badge: 'Most Popular',
    category: 'Child care',
    title: 'Babysitters & Nannies',
    image: photo('1484665754804-74b091211472', 400, 400),
    learnMore: '/care-services/child-care',
    getStarted: '/find-care/search?service=child-care',
  },
}

export const intro = {
  image: photo('1516627145497-ae6968895b74', 1400, 1400),
  imageAlt: 'A toddler playing with a toy camera in a bright playroom',
  title: ['Making trusted', 'care simple', 'to find'],
  text: 'Find babysitters, senior companions, housekeepers, pet sitters and tutors near you. Browse for free, compare verified profiles and connect with the caregivers who fit your family.',
  cta: { label: 'Find your caregiver', href: '/find-care/search' },
}

export type Feature = { icon: IconName; title: string; text: string }

export const features: Feature[] = [
  {
    icon: 'shield',
    title: 'Verified, dated badges',
    text: 'See exactly which checks a caregiver completed and when, never a vague “verified” label.',
  },
  {
    icon: 'pin',
    title: 'Truly local caregivers',
    text: 'Neighbors helping neighbors, starting in Connecticut, Massachusetts and New York.',
  },
  {
    icon: 'lock',
    title: 'Private by default',
    text: 'Exact addresses stay hidden until you share them. Children’s details never appear publicly.',
  },
  {
    icon: 'tag',
    title: 'Simple, honest pricing',
    text: 'Plan benefits, price and renewal terms are shown before you pay. No surprises.',
  },
]

export type Plan = {
  id: string
  name: string
  meta: string
  price: string
  unit: string
  note: string
  perks: string[]
  tone: Tone
  pill: string
  href: string
}

/** Pilot pricing from the business proposal. */
export const plans: Plan[] = [
  {
    id: 'family-premium',
    name: 'Family Premium',
    meta: 'For families · Most popular',
    price: '$12.99',
    unit: '/month',
    note: 'or $9.99/mo billed annually',
    perks: [
      'Unlimited care posts',
      'Message & interview caregivers',
      'Full profiles & shortlist',
    ],
    tone: 'sage',
    pill: 'Cancel anytime',
    href: '/account',
  },
  {
    id: 'family-pass',
    name: '30-Day Pass',
    meta: 'For families · Short-term',
    price: '$9.99',
    unit: 'one-time',
    note: 'Never renews, nothing to cancel',
    perks: [
      'Unlimited job posts for 30 days',
      'Message up to 15 caregivers',
      'Ends automatically',
    ],
    tone: 'sage',
    pill: 'Never auto-renews',
    href: '/account',
  },
  {
    id: 'family-free',
    name: 'Family Basic',
    meta: 'For families · Free',
    price: '$0',
    unit: 'forever',
    note: 'No card required',
    perks: [
      'Household profile',
      'Browse limited profiles',
      'Read family reviews',
    ],
    tone: 'sage',
    pill: 'Free to join',
    href: '/account',
  },
  {
    id: 'seeker-premium',
    name: 'Caregiver Premium',
    meta: 'For caregivers · Optional',
    price: '$12.99',
    unit: '/month',
    note: 'or $9.99/mo billed annually',
    perks: [
      'Message families directly',
      'Featured local placement',
      'Advanced availability calendar',
    ],
    tone: 'clay',
    pill: 'Cancel anytime',
    href: '/caregivers/join',
  },
  {
    id: 'seeker-free',
    name: 'Caregiver Basic',
    meta: 'For caregivers · Free',
    price: '$0',
    unit: 'forever',
    note: 'Always free for caregivers',
    perks: [
      'Create your profile',
      'Browse local jobs',
      'Respond to opportunities',
    ],
    tone: 'clay',
    pill: 'Free to join',
    href: '/caregivers/join',
  },
  {
    id: 'business',
    name: 'Business Premium',
    meta: 'For agencies · EIN required',
    price: '$14.99',
    unit: '/month',
    note: 'or $12.99/mo billed annually',
    perks: [
      'Access for 2 team members',
      'Business profile & care leads',
      'Home care & cleaning services',
    ],
    tone: 'teal',
    pill: 'Business name & EIN',
    href: '/contact',
  },
]

export const showcases = {
  care: {
    id: 'find-care',
    number: '01',
    title: 'Find Care',
    text: 'Discover trusted local caregivers for every stage of family life. Browse for free, compare dated verification badges and connect when you’re ready.',
    image: photo('1511895426328-dc8714191300', 2200, 1400),
    imageAlt: 'A large family holding hands on the beach at sunset',
  },
  membership: {
    id: 'membership',
    number: '02',
    title: 'Membership',
    text: 'Join free and upgrade only when you’re ready to message and hire. Price and renewal terms are always shown before you pay.',
    image: photo('1529156069898-49953e39b3ac', 2200, 1400),
    imageAlt: 'Friends sitting together outdoors on a summer day',
  },
}

export const ctas = {
  care: {
    lead: 'Find the right',
    accent: 'care for your family',
    tone: 'sage' as Tone,
    text: 'Explore every type of care to see how it works, or post a free care request and let local caregivers come to you.',
    link: { label: 'Explore all care', href: '/care-services' },
    button: { label: 'Post a care request', href: '/find-care/search' },
  },
  membership: {
    lead: 'Simple pricing,',
    accent: 'no surprises',
    tone: 'clay' as Tone,
    text: 'We remind you 7 days before every renewal, you can cancel online anytime, and you get a full refund within 7 days if you haven’t contacted anyone. Founding members save 25% during the pilot.',
    link: { label: 'Billing & refund policy', href: '/#faq' },
    button: { label: 'Join free today', href: '/account' },
  },
}

/** `providerId` links the tile to the caregiver's (demo) profile. */
export type CommunityTile = {
  name: string
  role: string
  image: string
  providerId: string
}

/** Illustrative caregiver portraits for the community section; each matches a simulated demo profile. */
export const communityTiles: CommunityTile[] = [
  {
    name: 'Maria L.',
    providerId: 'maria-l',
    role: 'Nanny · West Hartford',
    image: photo('1580489944761-15a19d654956', 600, 800),
  },
  {
    name: 'Danielle R.',
    providerId: 'danielle-r',
    role: 'Senior companion · Glastonbury',
    image: photo('1573497019940-1c28c88b4f3e', 600, 800),
  },
  {
    name: 'Aisha K.',
    providerId: 'aisha-k',
    role: 'Tutor · Windsor',
    image: photo('1531123897727-8f129e1688ce', 600, 800),
  },
  {
    name: 'Hannah P.',
    providerId: 'hannah-p',
    role: 'Pet sitter · Springfield',
    image: photo('1438761681033-6461ffad8d80', 600, 800),
  },
  {
    name: 'Grace T.',
    providerId: 'grace-t',
    role: 'Babysitter · Albany',
    image: photo('1494790108377-be9c29b29330', 600, 800),
  },
  {
    name: 'Mei S.',
    providerId: 'mei-s',
    role: 'Housekeeper · New Haven',
    image: photo('1534528741775-53994a69daeb', 600, 800),
  },
]

export const safety = {
  image: photo('1580489944761-15a19d654956', 1200, 1500),
  imageAlt: 'A smiling caregiver',
  title: ['Safety,', 'on your terms.'],
  label: 'Background checks, with consent',
  text: 'Caregivers can complete a background check through our screening provider’s secure flow, with separate consent. Profiles show a dated badge naming the exact check, so you always know what was verified and when.',
  cta: { label: 'Visit the Safety Center', href: '/resources' },
}

export type Step = { title: string; text: string }

export const howItWorks = {
  image: photo('1556228453-efd6c1ff04f6', 2200, 1400),
  intro:
    'Follow a few simple steps to find, meet and hire a caregiver you trust, usually within a week.',
  steps: [
    {
      title: 'Create your free profile',
      text: 'Tell us what you need and post a care request in minutes. Your exact address stays private.',
    },
    {
      title: 'Browse & shortlist',
      text: 'Filter by service, availability, rate guide and credentials. Shortlist favorites and start a conversation.',
    },
    {
      title: 'Interview & hire directly',
      text: 'Meet the caregivers you like, check their dated verification badges and choose the right fit.',
    },
  ] satisfies Step[],
}

export type Article = {
  title: string
  image: string
  href: string
  tall?: boolean
}

export const careGuide = {
  heading: 'Expert advice for hiring, safety and everyday care.',
  text: 'Practical, plain-English guides and real stories to help families and caregivers feel confident.',
  articles: [
    {
      title: 'How to choose a caregiver you can trust',
      image: photo('1521791136064-7986c2920216', 900, 1000),
      href: '/resources/choosing-a-caregiver',
    },
    {
      title: 'Starting the care conversation with an aging parent',
      image: photo('1576765608535-5f04d1e3f289', 900, 1200),
      href: '/resources/starting-a-care-conversation',
      tall: true,
    },
    {
      title: 'Caring for the caregiver: avoiding burnout',
      image: photo('1544027993-37dbfe43562a', 900, 1000),
      href: '/resources/caregiver-wellbeing',
    },
    {
      title: 'What a background check can, and can’t, tell you',
      image: photo('1556228453-efd6c1ff04f6', 900, 700),
      href: '/resources',
    },
    {
      title: 'Finding the right tutor for your child',
      image: photo('1588075592446-265fd1e6e76f', 900, 700),
      href: '/resources',
    },
    {
      title: 'Getting your home ready for a new pet sitter',
      image: photo('1552053831-71594a27632d', 900, 700),
      href: '/resources',
    },
  ] satisfies Article[],
}

export type FAQ = { question: string; answer: string }

export const faqs: FAQ[] = [
  {
    question: 'Is CareNetwork a care agency?',
    answer:
      'No. CareNetwork is a marketplace that helps families and caregivers find and talk to each other. Families interview and hire caregivers directly. Household hiring can create tax obligations for families, so our Care Guide links to IRS guidance.',
  },
  {
    question: 'Where is CareNetwork available?',
    answer:
      'We’re piloting in Connecticut, Massachusetts and New York, and will expand across New England and the rest of the U.S. as local demand grows.',
  },
  {
    question: 'What can I do with a free account?',
    answer:
      'Families can create a household profile, browse a limited number of caregiver profiles, read reviews and post a request. Caregivers can create a profile, browse jobs and respond to opportunities. Messaging and full profiles are part of Premium.',
  },
  {
    question: 'Can I cancel or get a refund?',
    answer:
      'Yes. Cancel online at any time and keep access until your billing period ends. We remind you 7 days before every renewal, and if you haven’t contacted anyone within 7 days of a charge you can request a full refund. The 30-Day Pass never renews.',
  },
  {
    question: 'Are caregivers background checked?',
    answer:
      'Caregivers can complete a background check through our screening provider, with their separate consent. Profiles show a dated badge naming the check completed. A completed check can’t guarantee safety or qualifications, so we always recommend interviews and references.',
  },
  {
    question: 'Do caregivers have to pay?',
    answer:
      'No. Creating a profile, browsing jobs and responding to families is free. Caregiver Premium is optional and adds tools like direct messaging and featured placement.',
  },
]
