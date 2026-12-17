import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { demoControls } from '@/features/marketplace/api'
import {
  errorMessage,
  usePersonas,
  useResetDemo,
  useSession,
  useSignInAs,
  useSignOut,
} from '@/features/marketplace/hooks/queries'
import { Icon } from '@/shared/components/Icon'
import { Avatar } from '@/shared/ui/Avatar'
import { easeOutExpo } from '@/shared/ui/motionUtils'
import { Subheading } from '@/shared/ui/Subheading'
import { toast } from '@/shared/ui/toast'

const simulated = [
  'Caregivers, families, reviews and bookings are fictional sample data.',
  'Changes are saved in this browser only (localStorage), and sync across tabs.',
  'No payments are taken and no emails or texts are sent.',
]

const realIntegrations = [
  'Secure sign-in',
  'Background-check provider',
  'Payments & payouts',
  'Email/SMS notifications',
  'Messaging',
]

/**
 * Always-visible marker that the site runs on simulated data, with demo tools:
 * switch persona to play either side of a booking, or reset everything.
 */
export function DemoPanel() {
  const [open, setOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const panelId = useId()
  const root = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const session = useSession()
  const personas = usePersonas()
  const signInAs = useSignInAs()
  const signOut = useSignOut()
  const reset = useResetDemo()

  useEffect(() => {
    setOpen(false)
    setConfirmReset(false)
  }, [location.key])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) =>
      event.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!demoControls) return null

  return (
    <div
      className="gl fixed bottom-4 left-4 z-[55] transition-[bottom] duration-300 in-data-[sticky-cta=true]:max-lg:bottom-[5.25rem]"
      ref={root}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-label="Demo mode"
            className="rounded-card bg-charcoal absolute bottom-full left-0 mb-2 max-h-[calc(100dvh-7rem)] w-[min(23rem,calc(100vw-2rem))] origin-bottom-left overflow-y-auto overscroll-contain p-4 text-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)]"
            data-lenis-prevent
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            id={panelId}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            role="dialog"
            transition={{ duration: 0.35, ease: easeOutExpo }}
          >
            <p className="text-[1.05rem]">You’re exploring a demo</p>
            <ul className="mt-3 grid gap-2 text-[0.82rem] text-white/75">
              {simulated.map((line) => (
                <li className="flex gap-2" key={line}>
                  <Icon
                    className="mt-0.5 shrink-0 text-[#e8cf8f]"
                    name="sparkles"
                    size={13}
                  />
                  {line}
                </li>
              ))}
            </ul>
            <Subheading className="mt-4 block text-white/45">
              Not yet connected (real backend)
            </Subheading>
            <p className="mt-1.5 flex flex-wrap gap-1">
              {realIntegrations.map((item) => (
                <span
                  className="rounded-btn border border-white/15 px-1.5 py-0.5 text-[0.72rem] text-white/70"
                  key={item}
                >
                  {item}
                </span>
              ))}
            </p>

            <Subheading className="mt-5 block text-white/45">
              Switch persona
            </Subheading>
            <ul className="mt-2 grid gap-1">
              {personas.data?.map((persona) => {
                const current = session.data?.userId === persona.userId
                return (
                  <li key={persona.userId}>
                    <button
                      aria-current={current || undefined}
                      className={`rounded-btn flex w-full items-center gap-2.5 px-2 py-1.5 text-left transition-colors ${current ? 'bg-white/12' : 'hover:bg-white/8'}`}
                      disabled={signInAs.isPending || current}
                      onClick={() =>
                        signInAs.mutate(persona.userId, {
                          onSuccess: (s) =>
                            toast.success(`Now viewing as ${s.name}`),
                          onError: (error) => toast.error(errorMessage(error)),
                        })
                      }
                      type="button"
                    >
                      <Avatar
                        name={persona.name}
                        photo={persona.photo}
                        size="xs"
                      />
                      <span className="min-w-0 flex-1 truncate text-[0.85rem]">
                        {persona.name}{' '}
                        <span className="text-white/50">
                          ·{' '}
                          {persona.role === 'customer' ? 'Family' : 'Caregiver'}
                        </span>
                      </span>
                      {current && (
                        <Icon
                          className="text-[#a9c39b]"
                          name="check"
                          size={14}
                        />
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="mt-4 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-4">
              {session.data ? (
                <button
                  className="rounded-btn border border-white/15 px-3 py-2 text-[0.82rem] transition-colors hover:bg-white/8"
                  onClick={() =>
                    signOut.mutate(undefined, {
                      onSuccess: () => toast.info('Signed out'),
                    })
                  }
                  type="button"
                >
                  Sign out
                </button>
              ) : (
                <button
                  className="rounded-btn border border-white/15 px-3 py-2 text-[0.82rem] transition-colors hover:bg-white/8"
                  onClick={() => navigate('/account')}
                  type="button"
                >
                  Sign in
                </button>
              )}
              <button
                className={`rounded-btn px-3 py-2 text-[0.82rem] transition-colors ${confirmReset ? 'bg-rust hover:bg-[#924a34]' : 'border border-white/15 hover:bg-white/8'}`}
                disabled={reset.isPending}
                onClick={() => {
                  if (!confirmReset) return setConfirmReset(true)
                  reset.mutate(undefined, {
                    onSuccess: () => {
                      setConfirmReset(false)
                      toast.success(
                        'Demo data reset to the original sample set.',
                      )
                    },
                  })
                }}
                type="button"
              >
                {reset.isPending
                  ? 'Resetting…'
                  : confirmReset
                    ? 'Confirm reset'
                    : 'Reset demo data'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        aria-controls={panelId}
        aria-expanded={open}
        className="rounded-btn ease-out-expo flex items-center gap-2 border border-dashed border-[#c9b27a] bg-[#fdf9ec]/95 py-2 pr-3 pl-2.5 text-[0.8rem] text-[#5f4d22] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] backdrop-blur transition-[scale] duration-300 active:scale-[0.97]"
        onClick={() => setOpen(!open)}
        type="button"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#c9a24a] opacity-60 motion-reduce:hidden" />
          <span className="relative h-2 w-2 rounded-full bg-[#b38b2e]" />
        </span>
        <span>
          Demo mode
          {session.data && (
            <span className="hidden text-[#8a7440] sm:inline">
              {' '}
              · {session.data.name}
            </span>
          )}
        </span>
        <Icon
          className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          name="chevronDown"
          size={13}
        />
      </button>
    </div>
  )
}
