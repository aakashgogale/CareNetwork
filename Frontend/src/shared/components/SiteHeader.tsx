import { AnimatePresence, motion } from 'framer-motion'
import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import {
  HeaderAccountLink,
  HeaderSearchButton,
} from '@/features/marketplace/components/HeaderActions'
import { Icon, type IconName } from '@/shared/components/Icon'
import { Logo } from '@/shared/components/Logo'
import { careServices } from '@/shared/constants/services'
import { lockScroll } from '@/shared/scroll/smoothScroll'
import { ArrowGlyph } from '@/shared/ui/Button'
import { easeOutExpo } from '@/shared/ui/motionUtils'
import { Subheading } from '@/shared/ui/Subheading'

type MenuLink = { label: string; meta: string; href: string; icon: IconName }

type MenuItem = {
  kind: 'menu'
  id: string
  label: string
  links: MenuLink[]
  promo: { title: string; image: string; href: string; cta: string }
}

type NavItem = { kind: 'link'; label: string; href: string } | MenuItem

const navItems: NavItem[] = [
  {
    kind: 'menu',
    id: 'care',
    label: 'Find Care',
    links: careServices.map((service) => ({
      label: service.shortTitle,
      meta: service.bullets.slice(0, 2).join(' · '),
      href: `/care-services/${service.slug}`,
      icon: service.icon,
    })),
    promo: {
      title: 'Post a care request for free',
      image: careServices[0]?.image ?? '',
      href: '/find-care/search',
      cta: 'Find care',
    },
  },
  {
    kind: 'menu',
    id: 'jobs',
    label: 'Find Jobs',
    links: [
      {
        label: 'Join as a caregiver',
        meta: 'Free profile',
        href: '/caregivers/join',
        icon: 'user',
      },
      {
        label: 'Browse local jobs',
        meta: 'Families near you',
        href: '/caregivers/join',
        icon: 'search',
      },
      {
        label: 'Get verified',
        meta: 'Dated badges',
        href: '/how-it-works',
        icon: 'shield',
      },
      {
        label: 'Business accounts',
        meta: 'Agencies · EIN',
        href: '/#membership',
        icon: 'building',
      },
    ],
    promo: {
      title: 'Free for caregivers, always',
      image: careServices[1]?.image ?? '',
      href: '/caregivers/join',
      cta: 'Create profile',
    },
  },
  { kind: 'link', label: 'Membership', href: '/#membership' },
  { kind: 'link', label: 'Safety', href: '/#safety' },
]

/** Soft highlight that glides between nav items as the pointer moves across them. */
function HoverPill() {
  return (
    <motion.span
      aria-hidden="true"
      className="rounded-btn absolute inset-x-1 inset-y-0 bg-white/8"
      layoutId="nav-hover-pill"
      transition={{ type: 'spring', stiffness: 520, damping: 42, mass: 0.6 }}
    />
  )
}

function MegaPanel({ item }: { item: MenuItem }) {
  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="rounded-btn bg-charcoal/95 absolute top-full right-0 left-0 mt-1.5 grid grid-cols-[1fr_15rem] gap-1.5 p-1.5 text-white shadow-2xl backdrop-blur-xl"
      exit={{ opacity: 0, y: -6 }}
      id={`mega-${item.id}`}
      initial={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.35, ease: easeOutExpo }}
    >
      <div className="grid grid-cols-2 content-start gap-px">
        {item.links.map((link, index) => (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 8 }}
            key={link.label}
            transition={{
              duration: 0.4,
              delay: 0.03 * index,
              ease: easeOutExpo,
            }}
          >
            <Link
              className="group rounded-btn flex items-center gap-3 px-3 py-3 transition-colors hover:bg-white/8"
              to={link.href}
            >
              <span className="rounded-btn group-hover:text-heading grid h-9 w-9 shrink-0 place-items-center bg-white/8 text-white/80 transition-colors group-hover:bg-white">
                <Icon name={link.icon} size={18} />
              </span>
              <span className="min-w-0">
                <span className="block text-[0.9rem]">{link.label}</span>
                <Subheading className="block truncate text-white/45">
                  {link.meta}
                </Subheading>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
      <Link
        className="group rounded-btn relative flex min-h-48 flex-col justify-end overflow-hidden p-4"
        to={item.promo.href}
      >
        <img
          alt=""
          className="ease-out-expo absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
          src={item.promo.image}
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/0" />
        <span className="relative text-[1.05rem] leading-tight">
          {item.promo.title}
        </span>
        <span className="relative mt-2 inline-flex items-center gap-2 text-sm text-white/80">
          <ArrowGlyph />
          {item.promo.cta}
        </span>
      </Link>
    </motion.div>
  )
}

export function SiteHeader() {
  const location = useLocation()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileSection, setMobileSection] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const mobileBar = useRef<HTMLDivElement>(null)

  // The mobile bar turns solid once the page scrolls. Written straight to a
  // data attribute (styled by Tailwind) so scrolling never re-renders the header.
  useEffect(() => {
    const bar = mobileBar.current
    if (!bar) return
    const onScroll = () => {
      const scrolled = String(window.scrollY > 40)
      if (bar.dataset.scrolled !== scrolled) bar.dataset.scrolled = scrolled
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus whenever the route (or hash) changes.
  useEffect(() => {
    setOpenMenu(null)
    setMobileOpen(false)
  }, [location.key])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null)
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    lockScroll(mobileOpen)
    return () => lockScroll(false)
  }, [mobileOpen])

  const openNow = (id: string) => {
    window.clearTimeout(closeTimer.current)
    setOpenMenu(id)
  }
  const closeSoon = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 160)
  }

  const activeMenu = navItems.find(
    (item): item is MenuItem => item.kind === 'menu' && item.id === openMenu,
  )
  // One highlight at a time: the hovered/focused item, else the open menu's trigger.
  const highlighted = hovered ?? activeMenu?.label

  return (
    <header className="gl" id="top">
      {/* Desktop: floating, centred bar */}
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-2 right-0 left-0 z-50 mx-auto hidden w-[min(56rem,calc(100%-2rem))] lg:block"
        initial={{ opacity: 0, y: -20 }}
        onMouseLeave={closeSoon}
        transition={{ duration: 0.9, delay: 0.2, ease: easeOutExpo }}
      >
        <div className="rounded-btn bg-charcoal/88 flex h-14 items-stretch overflow-hidden text-white shadow-[0_10px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur-xl">
          <div className="flex items-center pr-10 pl-5">
            <Logo light />
          </div>
          <nav
            aria-label="Main navigation"
            className="flex flex-1 items-center"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setHovered(null)
            }}
            onMouseLeave={() => setHovered(null)}
          >
            {navItems.map((item, index) => (
              <Fragment key={item.label}>
                {index > 0 && (
                  <span aria-hidden="true" className="h-4 w-px bg-white/15" />
                )}
                {item.kind === 'link' ? (
                  <Link
                    className="relative px-4 py-2 text-[0.9rem] text-white/90 transition-colors hover:text-white"
                    onFocus={() => setHovered(item.label)}
                    onMouseEnter={() => {
                      setHovered(item.label)
                      setOpenMenu(null)
                    }}
                    to={item.href}
                  >
                    {highlighted === item.label && <HoverPill />}
                    <span className="relative">{item.label}</span>
                  </Link>
                ) : (
                  <button
                    aria-controls={`mega-${item.id}`}
                    aria-expanded={openMenu === item.id}
                    className="relative flex items-center gap-1 px-4 py-2 text-[0.9rem] text-white/90 transition-colors hover:text-white"
                    onClick={() =>
                      setOpenMenu(openMenu === item.id ? null : item.id)
                    }
                    onFocus={() => setHovered(item.label)}
                    onMouseEnter={() => {
                      setHovered(item.label)
                      openNow(item.id)
                    }}
                    type="button"
                  >
                    {highlighted === item.label && <HoverPill />}
                    <span className="relative">{item.label}</span>
                    <Icon
                      className={`ease-out-expo relative transition-transform duration-500 ${openMenu === item.id ? 'rotate-180' : ''}`}
                      name="chevronDown"
                      size={14}
                    />
                  </button>
                )}
              </Fragment>
            ))}
          </nav>
          <HeaderSearchButton variant="desktop" />
          <HeaderAccountLink variant="desktop" />
        </div>
        <div onMouseEnter={() => activeMenu && openNow(activeMenu.id)}>
          <AnimatePresence mode="wait">
            {activeMenu && <MegaPanel item={activeMenu} key={activeMenu.id} />}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Mobile & tablet: full-width bar */}
      <div
        className={`data-[scrolled=true]:bg-charcoal/95 fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between px-4 text-white transition-colors duration-500 data-[scrolled=true]:bg-none data-[scrolled=true]:backdrop-blur-xl lg:hidden ${
          // Solid on inner pages: their light canvas gives the white logo no contrast.
          mobileOpen || location.pathname !== '/'
            ? 'bg-charcoal/95 bg-none backdrop-blur-xl'
            : 'bg-gradient-to-b from-black/45 to-black/0'
        }`}
        ref={mobileBar}
      >
        <div className="-ml-2 flex items-center">
          <button
            aria-controls="mobile-menu"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="grid h-10 w-10 place-items-center"
            onClick={() => setMobileOpen(!mobileOpen)}
            type="button"
          >
            <Icon name={mobileOpen ? 'close' : 'menuTwo'} size={22} />
          </button>
          <HeaderSearchButton variant="mobile" />
        </div>
        <Logo
          className="absolute left-1/2 -translate-x-1/2 py-3 max-[359px]:text-[1.15rem]"
          light
        />
        <HeaderAccountLink variant="mobile" />
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            aria-label="Mobile navigation"
            className="bg-charcoal fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain px-4 pt-20 pb-8 text-white lg:hidden"
            data-lenis-prevent
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            id="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: easeOutExpo }}
          >
            {navItems.map((item, index) => (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="border-t border-dotted border-white/20"
                initial={{ opacity: 0, y: 16 }}
                key={item.label}
                transition={{
                  duration: 0.6,
                  delay: 0.15 + index * 0.05,
                  ease: easeOutExpo,
                }}
              >
                {item.kind === 'link' ? (
                  <Link
                    className="group flex items-center justify-between py-5 text-2xl tracking-tight"
                    to={item.href}
                  >
                    {item.label}
                    <ArrowGlyph />
                  </Link>
                ) : (
                  <>
                    <button
                      aria-expanded={mobileSection === item.id}
                      className="flex w-full items-center justify-between py-5 text-left text-2xl tracking-tight"
                      onClick={() =>
                        setMobileSection(
                          mobileSection === item.id ? null : item.id,
                        )
                      }
                      type="button"
                    >
                      {item.label}
                      <Icon
                        className={`transition-transform duration-300 ${mobileSection === item.id ? 'rotate-180' : ''}`}
                        name="chevronDown"
                        size={20}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {mobileSection === item.id && (
                        <motion.div
                          animate={{ height: 'auto', opacity: 1 }}
                          className="overflow-hidden"
                          exit={{ height: 0, opacity: 0 }}
                          initial={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.45, ease: easeOutExpo }}
                        >
                          <div className="grid gap-1 pb-5">
                            {item.links.map((link) => (
                              <Link
                                className="flex items-center gap-3 py-2 text-white/75"
                                key={link.label}
                                to={link.href}
                              >
                                <Icon name={link.icon} size={18} />
                                {link.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
              </motion.div>
            ))}
            <div className="mt-auto grid gap-2 pt-8">
              <Link
                className="rounded-btn text-heading bg-white py-3.5 text-center"
                to="/find-care/search"
              >
                Find your caregiver
              </Link>
              <Link
                className="rounded-btn border border-white/25 py-3.5 text-center"
                to="/caregivers/join"
              >
                Find caregiving jobs
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
