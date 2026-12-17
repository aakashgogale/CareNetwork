import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { Icon } from '@/shared/components/Icon'
import { Logo } from '@/shared/components/Logo'
import { careServices } from '@/shared/constants/services'
import { site } from '@/shared/constants/site'
import { scrollToTarget } from '@/shared/scroll/smoothScroll'
import { ArrowGlyph } from '@/shared/ui/Button'
import { FadeIn, Marquee, SplitText } from '@/shared/ui/motion'
import { Subheading } from '@/shared/ui/Subheading'

const columns = [
  {
    title: 'Care services',
    links: careServices.map((service) => ({
      label: service.shortTitle,
      href: `/care-services/${service.slug}`,
    })),
  },
  {
    title: 'Membership',
    links: [
      { label: 'Family Premium', href: '/#membership' },
      { label: '30-Day Pass', href: '/#membership' },
      { label: 'Caregiver Premium', href: '/#membership' },
      { label: 'Business Premium', href: '/#membership' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Care Guide', href: '/resources' },
      { label: 'Safety Center', href: '/#safety' },
      { label: 'How it works', href: '/how-it-works' },
      { label: 'Billing & refund policy', href: '/#faq' },
      { label: 'About CareNetwork', href: '/about' },
      { label: 'Contact us', href: '/contact' },
    ],
  },
]

function Newsletter() {
  const [done, setDone] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // Not connected to an email service yet.
    setDone(true)
  }

  return (
    <form className="flex-1" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="footer-email">
        Email address
      </label>
      <div className="flex items-center gap-4 border-b border-white/40 pb-2 transition-colors focus-within:border-white">
        <input
          autoComplete="email"
          className="-my-2.5 min-w-0 flex-1 bg-transparent py-2.5 text-[0.9rem] text-white outline-none placeholder:text-white/45"
          id="footer-email"
          name="email"
          placeholder="Your email..."
          required
          type="email"
        />
        <button
          className="group -my-2.5 flex items-center gap-2 py-2.5 text-[0.9rem]"
          type="submit"
        >
          <ArrowGlyph />
          {done ? 'Subscribed' : 'Subscribe'}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 text-xs text-white/45">
        {done
          ? 'Thanks! You’re on the list.'
          : 'Care tips and pilot news, once a month.'}
      </p>
    </form>
  )
}

export function SiteFooter() {
  return (
    <footer className="gl mx-auto max-w-[1920px] px-2 pt-24 pb-2">
      <div className="rounded-card bg-charcoal px-5 pt-8 pb-10 text-white md:px-10 lg:px-[7%]">
        <div className="relative flex flex-col items-center gap-4 md:block md:text-center">
          <Logo className="-my-2 py-2 text-[1.6rem]" light />
          <div className="flex gap-2 md:absolute md:top-0 md:right-0">
            <a
              aria-label="CareNetwork on Instagram"
              className="hover:text-heading grid h-8 w-8 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white"
              href={site.social.instagram}
              rel="noreferrer"
              target="_blank"
            >
              <Icon name="instagram" size={15} />
            </a>
            <a
              aria-label="CareNetwork on Facebook"
              className="hover:text-heading grid h-8 w-8 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white"
              href={site.social.facebook}
              rel="noreferrer"
              target="_blank"
            >
              <Icon name="facebook" size={15} />
            </a>
          </div>
        </div>

        <SplitText
          className="mx-auto mt-16 mb-16 max-w-4xl text-center text-[clamp(2.3rem,calc(var(--fluid)*3.8),3.9rem)] md:mt-20 md:mb-20"
          lines={[
            'Good care, close to home.',
            'Trusted help, right next door.',
          ]}
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-3">
          <div className="min-w-0 lg:col-span-7">
            <div className="grid gap-10 border-t border-dotted border-white/25 pt-4 sm:grid-cols-3 sm:gap-3">
              {columns.map((column) => (
                <div key={column.title}>
                  <Subheading className="text-white/55">
                    {column.title}
                  </Subheading>
                  <ul className="mt-5 grid gap-1.5 pointer-coarse:mt-3 pointer-coarse:gap-0">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          className="inline-block text-[0.95rem] text-white/90 transition-colors hover:text-white/55 pointer-coarse:py-2.5"
                          to={link.href}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-12 grid gap-8 border-t border-dotted border-white/25 pt-4 sm:grid-cols-2 sm:gap-3">
              <div>
                <Subheading className="text-white/55">
                  For membership & billing questions:
                </Subheading>
                <a
                  className="mt-2.5 -mb-2.5 block py-2.5 text-[0.95rem] hover:text-white/60"
                  href={`mailto:${site.supportEmail}`}
                >
                  {site.supportEmail}
                </a>
              </div>
              <div>
                <Subheading className="text-white/55">
                  For all other questions:
                </Subheading>
                <a
                  className="mt-2.5 -mb-2.5 block py-2.5 text-[0.95rem] hover:text-white/60"
                  href={`mailto:${site.email}`}
                >
                  {site.email}
                </a>
              </div>
            </div>

            <div className="mt-12 flex flex-col gap-6 border-t border-dotted border-white/25 pt-8 sm:flex-row sm:items-start sm:gap-10">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-white/25 text-center">
                <Subheading className="text-[0.55rem] leading-tight text-white/70">
                  Pilot
                  <br />
                  CT·MA·NY
                </Subheading>
              </div>
              <Newsletter />
            </div>
          </div>

          <FadeIn className="flex min-w-0 flex-col gap-1.5 lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9">
            <Link
              className="group rounded-card bg-sage relative flex h-80 flex-col justify-between overflow-hidden pt-4 transition-colors duration-500 hover:bg-[#5d7553]"
              to="/find-care/search"
            >
              <Subheading className="px-4 text-white/85">
                Ready to get started?
              </Subheading>
              <Marquee className="pb-4" duration={14}>
                <span className="pr-10 text-[clamp(3rem,calc(var(--fluid)*5),4.6rem)] leading-none tracking-[-0.04em] whitespace-nowrap">
                  Find your caregiver
                </span>
              </Marquee>
            </Link>
            <Link
              className="group rounded-btn text-heading hover:bg-cream-dark flex items-center gap-2 self-end bg-white px-5 py-3 text-[0.9rem] transition-colors"
              to="/account"
            >
              <ArrowGlyph />
              Member Login
            </Link>
          </FadeIn>
        </div>

        <p className="mt-12 flex items-start gap-2 text-xs text-white/55">
          <Icon className="mt-px shrink-0" name="alert" size={14} />
          CareNetwork is a marketplace, not an agency or an emergency service.
          If someone is in danger, call 911.
        </p>
      </div>

      <div className="text-body flex flex-col gap-3 px-1 py-4 text-[0.72rem] md:flex-row md:items-center md:justify-between">
        <span>
          © {new Date().getFullYear()} CareNetwork. All rights reserved.
        </span>
        <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1">
          <Link
            className="hover:text-heading -my-2 inline-block py-2 underline underline-offset-2"
            to="/privacy"
          >
            Privacy Policy
          </Link>
          <Link
            className="hover:text-heading -my-2 inline-block py-2 underline underline-offset-2"
            to="/terms"
          >
            Terms & Conditions
          </Link>
          <Link
            className="hover:text-heading -my-2 inline-block py-2 underline underline-offset-2"
            to="/background-check-disclosure"
          >
            Background Check Disclosure
          </Link>
        </nav>
        <a
          className="group hover:text-heading -my-2 inline-flex items-center gap-1.5 py-2"
          href="#top"
          onClick={(event) => {
            event.preventDefault()
            scrollToTarget(0)
          }}
        >
          Back to top
          <Icon
            className="transition-transform group-hover:-translate-y-0.5"
            name="arrowUpRight"
            size={12}
          />
        </a>
      </div>
    </footer>
  )
}
