import { useState, type FormEvent } from 'react'

import type { Persona, ServiceSlug } from '@/features/marketplace/api/types'
import { SimulatedTag } from '@/features/marketplace/components/Badges'
import {
  errorMessage,
  usePersonas,
  useSignInAs,
  useSignUp,
} from '@/features/marketplace/hooks/queries'
import {
  getService,
  pilotCities,
  serviceSlugs,
} from '@/features/marketplace/lib/catalog'
import { firstName } from '@/features/marketplace/lib/format'
import { Icon } from '@/shared/components/Icon'
import { Avatar, Skeleton } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import {
  ChoiceChip,
  Field,
  GroupLabel,
  inputClasses,
  SelectChevron,
} from '@/shared/ui/Field'
import { Subheading } from '@/shared/ui/Subheading'
import { toast } from '@/shared/ui/toast'

function PersonaButton({
  persona,
  onChoose,
  busy,
}: {
  persona: Persona
  onChoose: () => void
  busy: boolean
}) {
  return (
    <button
      className="group rounded-card border-stroke ease-out-expo flex w-full items-center gap-3 border bg-white p-3.5 text-left transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:border-[#bdbdbd] hover:shadow-[0_16px_40px_-28px_rgba(0,0,0,0.35)] disabled:opacity-60"
      disabled={busy}
      onClick={onChoose}
      type="button"
    >
      <Avatar name={persona.name} photo={persona.photo} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block text-[1rem]">
          {persona.name}{' '}
          <span className="text-body text-[0.85rem]">· {persona.city}</span>
        </span>
        <span className="text-body block text-[0.82rem] leading-snug">
          {persona.description}
        </span>
      </span>
      <span className="text-heading flex shrink-0 items-center gap-1 text-[0.85rem]">
        <span className="hidden sm:inline">Continue</span>
        <Icon
          className="ease-out-expo transition-transform duration-500 group-hover:translate-x-1"
          name="arrowRight"
          size={16}
        />
      </span>
    </button>
  )
}

/** Password-less demo sign-in: choose a sample persona or create a family account. */
export function SignIn({ onSignedIn }: { onSignedIn: (name: string) => void }) {
  const personas = usePersonas()
  const signInAs = useSignInAs()
  const families = personas.data?.filter((p) => p.role === 'customer') ?? []
  const caregivers = personas.data?.filter((p) => p.role === 'provider') ?? []

  const choose = (persona: Persona) =>
    signInAs.mutate(persona.userId, {
      onSuccess: (session) => onSignedIn(session.name),
      onError: (error) => toast.error(errorMessage(error)),
    })

  const group = (title: string, list: Persona[]) => (
    <div>
      <GroupLabel>{title}</GroupLabel>
      <div className="grid gap-2">
        {personas.isPending
          ? [0, 1].map((index) => (
              <Skeleton className="rounded-card h-20 w-full" key={index} />
            ))
          : list.map((persona) => (
              <PersonaButton
                busy={signInAs.isPending}
                key={persona.userId}
                onChoose={() => choose(persona)}
                persona={persona}
              />
            ))}
      </div>
    </div>
  )

  return (
    <div className="grid gap-12 pt-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:pt-14">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Subheading className="text-body">Account</Subheading>
          <SimulatedTag>Demo sign-in</SimulatedTag>
        </div>
        <h1 className="mt-4 text-[clamp(2.4rem,5.4vw,4.4rem)]">
          Sign in to explore
        </h1>
        <p className="text-body mt-4 max-w-xl text-[1.02rem] leading-relaxed">
          This demo has no passwords. Continue as a sample family or caregiver
          to walk through searching, booking, accepting and reviewing. Every
          change is stored only in this browser.
        </p>
        <div className="mt-10 grid gap-8">
          {group('Families', families)}
          {group('Caregivers', caregivers)}
        </div>
      </div>
      <SignUpForm onSignedIn={onSignedIn} />
    </div>
  )
}

function SignUpForm({ onSignedIn }: { onSignedIn: (name: string) => void }) {
  const signUp = useSignUp()
  const [form, setForm] = useState({
    name: '',
    email: '',
    city: '',
    careNeeds: [] as ServiceSlug[],
  })
  const [touched, setTouched] = useState(false)
  const errors = {
    name: form.name.trim().length < 2 ? 'Enter your name.' : null,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      ? null
      : 'Enter a valid email.',
    city: form.city ? null : 'Choose your city.',
  }
  const show = (key: keyof typeof errors) => (touched ? errors[key] : null)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (Object.values(errors).some(Boolean)) return
    signUp.mutate(form, {
      onSuccess: (session) => onSignedIn(session.name),
      onError: (error) => toast.error(errorMessage(error)),
    })
  }

  const toggleNeed = (slug: ServiceSlug) =>
    setForm((current) => ({
      ...current,
      careNeeds: current.careNeeds.includes(slug)
        ? current.careNeeds.filter((s) => s !== slug)
        : [...current.careNeeds, slug],
    }))

  return (
    <form
      className="rounded-card border-stroke h-fit border bg-white p-5 sm:p-7 lg:sticky lg:top-24"
      noValidate
      onSubmit={onSubmit}
    >
      <h2 className="text-[1.6rem]">Create a family account</h2>
      <p className="text-body mt-2 text-[0.9rem]">
        Free to join. Uses the same simulated backend: no email is sent.
      </p>
      <div className="mt-6 grid gap-5">
        <Field error={show('name')} label="Full name">
          {(control) => (
            <input
              {...control}
              autoComplete="name"
              className={inputClasses}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              placeholder="Jordan Smith"
              value={form.name}
            />
          )}
        </Field>
        <Field
          error={show('email')}
          hint="Any address works in the demo."
          label="Email"
        >
          {(control) => (
            <input
              {...control}
              autoComplete="email"
              className={inputClasses}
              inputMode="email"
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              placeholder="you@example.com"
              type="email"
              value={form.email}
            />
          )}
        </Field>
        <Field error={show('city')} label="City">
          {(control) => (
            <div className="relative">
              <select
                {...control}
                className={`${inputClasses} appearance-none pr-9`}
                onChange={(event) =>
                  setForm({ ...form, city: event.target.value })
                }
                value={form.city}
              >
                <option value="">Choose a pilot city</option>
                {pilotCities.map((city) => (
                  <option key={city.city} value={city.city}>
                    {city.city}, {city.state}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>
          )}
        </Field>
        <fieldset>
          <legend className="text-heading mb-2 text-[0.85rem]">
            What care are you looking for?
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {serviceSlugs.map((slug) => (
              <ChoiceChip
                key={slug}
                onClick={() => toggleNeed(slug)}
                selected={form.careNeeds.includes(slug)}
              >
                <Icon name={getService(slug).icon} size={14} />
                {getService(slug).shortTitle}
              </ChoiceChip>
            ))}
          </div>
        </fieldset>
        <Button
          className="mt-1 w-full py-4"
          loading={signUp.isPending}
          type="submit"
        >
          {form.name.trim()
            ? `Create account for ${firstName(form.name.trim())}`
            : 'Create account'}
        </Button>
      </div>
    </form>
  )
}
