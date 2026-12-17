import { Link } from 'react-router-dom'

import { openGlobalSearch } from '@/features/marketplace/components/search/globalSearchStore'
import { useSession } from '@/features/marketplace/hooks/queries'
import { firstName } from '@/features/marketplace/lib/format'
import { Icon } from '@/shared/components/Icon'
import { Avatar } from '@/shared/ui/Avatar'

const isMac =
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad/i.test(navigator.userAgent)

/** Header button that opens the global search palette. */
export function HeaderSearchButton({
  variant,
}: {
  variant: 'desktop' | 'mobile'
}) {
  if (variant === 'mobile') {
    return (
      <button
        aria-label="Search caregivers"
        className="grid h-10 w-10 place-items-center"
        onClick={openGlobalSearch}
        type="button"
      >
        <Icon name="search" size={20} />
      </button>
    )
  }
  return (
    <button
      aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
      aria-label="Search caregivers"
      className="flex items-center gap-2 border-l border-white/10 px-4 text-[0.9rem] text-white/80 transition-colors hover:bg-white/5 hover:text-white"
      onClick={openGlobalSearch}
      type="button"
    >
      <Icon name="search" size={16} />
      <kbd className="rounded-btn hidden border border-white/20 px-1.5 py-0.5 font-mono text-[0.65rem] text-white/60 xl:inline">
        {isMac ? '⌘K' : 'Ctrl K'}
      </kbd>
    </button>
  )
}

/** "Login", or the signed-in persona's name and photo. */
export function HeaderAccountLink({
  variant,
}: {
  variant: 'desktop' | 'mobile'
}) {
  const { data: session } = useSession()
  const label = session ? firstName(session.name) : 'Login'
  const className =
    variant === 'desktop'
      ? 'flex items-center gap-2 bg-[#262626] px-6 text-[0.9rem] transition-colors hover:bg-black'
      : '-mr-2 flex items-center gap-1.5 self-stretch px-2 text-[0.9rem]'

  return (
    <Link
      aria-label={session ? `My account (${session.name})` : 'Log in'}
      className={className}
      to="/account"
    >
      {session ? (
        <Avatar
          className="ring-1 ring-white/30"
          name={session.name}
          photo={session.photo}
          size="xs"
        />
      ) : (
        <Icon name="user" size={14} />
      )}
      <span
        className={
          variant === 'mobile' && session ? 'max-[359px]:sr-only' : undefined
        }
      >
        {label}
      </span>
    </Link>
  )
}
