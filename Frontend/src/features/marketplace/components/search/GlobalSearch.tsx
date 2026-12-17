import { AnimatePresence, motion } from 'framer-motion'
import {
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import {
  closeGlobalSearch,
  isGlobalSearchOpen,
  setGlobalSearchOpen,
  useGlobalSearchOpen,
} from '@/features/marketplace/components/search/globalSearchStore'
import { SearchCombobox } from '@/features/marketplace/components/search/SearchCombobox'
import { getService } from '@/features/marketplace/lib/catalog'
import { searchHref } from '@/features/marketplace/lib/searchUrls'
import type { ServiceSlug } from '@/features/marketplace/api/types'
import { Icon } from '@/shared/components/Icon'
import { lockScroll } from '@/shared/scroll/smoothScroll'
import { easeOutExpo } from '@/shared/ui/motionUtils'
import { Subheading } from '@/shared/ui/Subheading'

const quickFilters: { label: string; service: ServiceSlug }[] = [
  { label: 'Babysitting', service: 'child-care' },
  { label: 'Childcare', service: 'child-care' },
  { label: 'Elderly care', service: 'senior-care' },
  { label: 'Special needs', service: 'adult-care' },
  { label: 'Housekeeping', service: 'housekeeping' },
  { label: 'Pet care', service: 'pet-care' },
  { label: 'Tutoring', service: 'tutoring' },
]

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

/** Site-wide search palette. Opens with Ctrl/⌘ K, "/" or the header search button. */
export function GlobalSearch() {
  const open = useGlobalSearchOpen()
  const navigate = useNavigate()
  const location = useLocation()
  const panel = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setGlobalSearchOpen(!isGlobalSearchOpen())
      } else if (
        event.key === '/' &&
        !isGlobalSearchOpen() &&
        !isTypingTarget(event.target)
      ) {
        event.preventDefault()
        setGlobalSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Navigating anywhere closes the palette.
  useEffect(() => closeGlobalSearch(), [location.key])

  useEffect(() => {
    if (!open) return
    restoreFocus.current = document.activeElement as HTMLElement | null
    lockScroll(true)
    return () => {
      lockScroll(false)
      restoreFocus.current?.focus?.()
    }
  }, [open])

  // Keep keyboard focus inside the dialog while it's open.
  const trapFocus = (event: ReactKeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeGlobalSearch()
      return
    }
    if (event.key !== 'Tab' || !panel.current) return
    const focusable = panel.current.querySelectorAll<HTMLElement>(
      'input, button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          animate={{ opacity: 1 }}
          className="gl fixed inset-0 z-[65] flex items-start justify-center bg-black/45 px-3 pt-[max(4.5rem,10vh)] backdrop-blur-sm sm:px-4"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onMouseDown={(event) =>
            event.target === event.currentTarget && closeGlobalSearch()
          }
          transition={{ duration: 0.25 }}
        >
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-label="Search CareNetwork"
            aria-modal="true"
            className="rounded-card bg-cream flex max-h-[calc(100dvh-6rem)] w-full max-w-2xl flex-col overflow-hidden shadow-[0_40px_120px_-40px_rgba(0,0,0,0.6)]"
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            onKeyDown={trapFocus}
            ref={panel}
            role="dialog"
            transition={{ duration: 0.45, ease: easeOutExpo }}
          >
            <div
              className="overflow-y-auto overscroll-contain p-3 sm:p-4"
              data-lenis-prevent
            >
              <SearchCombobox
                autoFocus
                onDone={closeGlobalSearch}
                variant="inline"
              />
              <div className="border-stroke mt-3 border-t px-1 pt-4">
                <Subheading className="text-body/70 mb-2.5 block">
                  Browse by care type
                </Subheading>
                <div className="flex flex-wrap gap-1.5">
                  {quickFilters.map((filter) => (
                    <button
                      className="rounded-btn border-stroke text-heading hover:border-heading inline-flex items-center gap-1.5 border bg-white px-3 py-2 text-[0.85rem] transition-colors"
                      key={filter.label}
                      onClick={() => {
                        navigate(searchHref({ service: filter.service }))
                        closeGlobalSearch()
                      }}
                      type="button"
                    >
                      <Icon name={getService(filter.service).icon} size={14} />
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-stroke text-body/80 hidden items-center justify-between border-t bg-white/60 px-4 py-2.5 text-[0.75rem] sm:flex">
              <span className="flex items-center gap-3">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> to navigate <Kbd>↵</Kbd> to select <Kbd>esc</Kbd>{' '}
                to close
              </span>
              <span>Searches simulated demo data</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="rounded-btn border-stroke text-heading inline-grid min-w-5 place-items-center border bg-white px-1 py-0.5 font-mono text-[0.68rem]">
      {children}
    </kbd>
  )
}
