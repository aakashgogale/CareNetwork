/**
 * SIMULATED PERSISTENCE. The demo "database" lives in this browser's
 * localStorage so changes survive reloads and stay in sync across tabs.
 * Nothing here talks to a server.
 */
import {
  createSeed,
  DATABASE_VERSION,
  type Database,
} from '@/features/marketplace/data/seed'
import type { Role } from '@/features/marketplace/api/types'

const DB_KEY = 'carenetwork.demo.db.v1'
const SESSION_KEY = 'carenetwork.demo.session.v1'

export type StoredSession = { userId: string; role: Role }

/** Falls back to memory when storage is blocked (e.g. some private modes). */
const memory = new Map<string, string>()
const storage = {
  get(key: string) {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return memory.get(key) ?? null
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      memory.set(key, value)
    }
  },
  remove(key: string) {
    try {
      window.localStorage.removeItem(key)
    } catch {
      memory.delete(key)
    }
  },
}

let cache: Database | null = null

function isDatabase(value: unknown): value is Database {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as Database).version === DATABASE_VERSION &&
    Array.isArray((value as Database).providers) &&
    Array.isArray((value as Database).bookings)
  )
}

function load(): Database {
  if (cache) return cache
  try {
    const parsed: unknown = JSON.parse(storage.get(DB_KEY) ?? 'null')
    if (isDatabase(parsed)) return (cache = parsed)
  } catch {
    // Corrupt or foreign data: fall through and reseed.
  }
  cache = createSeed()
  storage.set(DB_KEY, JSON.stringify(cache))
  return cache
}

/** Read-only access. Results are deep copies so callers can't mutate the store. */
export function readDb<T>(select: (db: Readonly<Database>) => T): T {
  return structuredClone(select(load()))
}

/** Transactional write: mutate a draft; it is persisted only if `apply` doesn't throw. */
export function writeDb<T>(apply: (draft: Database) => T): T {
  const draft = structuredClone(load())
  const result = apply(draft)
  cache = draft
  storage.set(DB_KEY, JSON.stringify(draft))
  return structuredClone(result)
}

export function resetDb() {
  cache = createSeed()
  storage.set(DB_KEY, JSON.stringify(cache))
  storage.remove(SESSION_KEY)
}

export function readSession(): StoredSession | null {
  try {
    const parsed = JSON.parse(
      storage.get(SESSION_KEY) ?? 'null',
    ) as StoredSession | null
    return parsed && typeof parsed.userId === 'string' ? parsed : null
  } catch {
    return null
  }
}

export function writeSession(session: StoredSession | null) {
  if (session) storage.set(SESSION_KEY, JSON.stringify(session))
  else storage.remove(SESSION_KEY)
}

/** Fires when another tab changes the demo data or session. */
export function onExternalChange(listener: () => void): () => void {
  const handler = (event: StorageEvent) => {
    if (event.key !== DB_KEY && event.key !== SESSION_KEY && event.key !== null)
      return
    cache = null
    listener()
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}
