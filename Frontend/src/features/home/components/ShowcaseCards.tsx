import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import type { Plan } from '@/features/home/data/homeContent'
import { Icon } from '@/shared/components/Icon'
import type { CareService } from '@/shared/constants/services'
import { ArrowLink, ButtonLink } from '@/shared/ui/Button'
import { Subheading } from '@/shared/ui/Subheading'
import { toneClasses } from '@/shared/ui/tones'

/** Shared frame: cream card with title block, visual area and a two-button footer, plus a caption pill below. */
function CardFrame({
  title,
  meta,
  visual,
  actions,
  pill,
}: {
  title: string
  meta: string
  visual: ReactNode
  actions: ReactNode
  pill: string
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <article className="rounded-card bg-cream text-heading flex h-[25rem] w-full flex-col overflow-hidden md:h-[27rem]">
        <div className="px-5 pt-5">
          <h3 className="text-[1.15rem] tracking-[-0.02em]">{title}</h3>
          <Subheading className="text-body/70 mt-1.5 block">{meta}</Subheading>
        </div>
        <div className="relative mx-5 my-4 flex-1">{visual}</div>
        <div className="grid grid-cols-2 items-center gap-2 p-1.5">
          {actions}
        </div>
      </article>
      <Subheading className="rounded-btn bg-black/30 px-2.5 py-1 text-white/90 backdrop-blur-sm">
        {pill}
      </Subheading>
    </div>
  )
}

export function ServiceCard({ service }: { service: CareService }) {
  return (
    <CardFrame
      actions={
        <>
          <ButtonLink
            className="w-full"
            to={`/find-care/search?service=${service.slug}`}
            tone={service.tone}
            variant="tone"
          >
            Get started
          </ButtonLink>
          <ArrowLink
            className="justify-self-center"
            to={`/care-services/${service.slug}`}
          >
            Learn more
          </ArrowLink>
        </>
      }
      meta={service.bullets.join(' + ')}
      pill={`Rate guide ${service.rateGuide}`}
      title={service.title}
      visual={
        <Link
          aria-label={`Learn more about ${service.title}`}
          className={`group rounded-btn absolute inset-0 block overflow-hidden ${toneClasses[service.tone].soft}`}
          to={`/care-services/${service.slug}`}
        >
          <img
            alt={service.imageAlt}
            className="ease-out-expo h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.06]"
            loading="lazy"
            src={service.image}
          />
          {service.popular && (
            <Subheading className="rounded-btn text-heading absolute top-2 left-2 bg-white/90 px-2 py-1">
              Most popular
            </Subheading>
          )}
        </Link>
      }
    />
  )
}

export function PlanCard({ plan }: { plan: Plan }) {
  const tone = toneClasses[plan.tone]

  return (
    <CardFrame
      actions={
        <>
          <ButtonLink
            className="w-full"
            to={plan.href}
            tone={plan.tone}
            variant="tone"
          >
            Choose plan
          </ButtonLink>
          <ArrowLink className="justify-self-center" to="/#faq">
            Details
          </ArrowLink>
        </>
      }
      meta={plan.meta}
      pill={plan.pill}
      title={plan.name}
      visual={
        <div
          className={`rounded-btn @container absolute inset-0 flex flex-col justify-between p-5 ${tone.soft}`}
        >
          <div>
            <p className="flex items-baseline gap-1.5">
              {/* Sized to the card (container query) so price + unit always fit on one line. */}
              <span className="text-[clamp(2.25rem,24cqi,3.2rem)] leading-none tracking-[-0.05em]">
                {plan.price}
              </span>
              <span className="text-body text-sm">{plan.unit}</span>
            </p>
            <p className="text-body mt-2 text-[0.8rem]">{plan.note}</p>
          </div>
          <ul className="border-heading/20 grid gap-2 border-t border-dotted pt-4">
            {plan.perks.map((perk) => (
              <li
                className="flex items-start gap-2 text-[0.85rem] leading-snug"
                key={perk}
              >
                <Icon
                  className={`mt-0.5 shrink-0 ${tone.text}`}
                  name="check"
                  size={15}
                />
                {perk}
              </li>
            ))}
          </ul>
        </div>
      }
    />
  )
}
