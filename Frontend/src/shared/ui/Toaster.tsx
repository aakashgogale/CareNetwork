import { AnimatePresence, motion } from 'framer-motion'

import { Icon } from '@/shared/components/Icon'
import { easeOutExpo } from '@/shared/ui/motionUtils'
import { dismissToast, useToasts, type ToastTone } from '@/shared/ui/toast'

const toneStyles: Record<
  ToastTone,
  { icon: 'check' | 'alert' | 'bell'; className: string }
> = {
  success: { icon: 'check', className: 'bg-sage text-white' },
  error: { icon: 'alert', className: 'bg-rust text-white' },
  info: { icon: 'bell', className: 'bg-white/15 text-white' },
}

export function Toaster() {
  const items = useToasts()
  return (
    <div
      aria-live="polite"
      className="gl pointer-events-none fixed inset-x-0 top-16 z-[70] flex flex-col items-center gap-2 px-4 lg:top-20"
      role="status"
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="rounded-btn bg-charcoal pointer-events-auto flex max-w-md items-center gap-3 py-2.5 pr-2 pl-2.5 text-[0.9rem] text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)]"
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            key={item.id}
            layout
            transition={{ duration: 0.45, ease: easeOutExpo }}
          >
            <span
              className={`rounded-btn grid h-6 w-6 shrink-0 place-items-center ${toneStyles[item.tone].className}`}
            >
              <Icon name={toneStyles[item.tone].icon} size={14} />
            </span>
            <span className="min-w-0 flex-1">{item.message}</span>
            <button
              aria-label="Dismiss notification"
              className="rounded-btn grid h-8 w-8 shrink-0 place-items-center text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              onClick={() => dismissToast(item.id)}
              type="button"
            >
              <Icon name="close" size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
