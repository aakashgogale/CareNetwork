/**
 * The single place the app chooses its backend.
 *
 * Today CareNetwork runs as a demo: `mockApi` simulates the backend in the
 * browser (localStorage, fake latency, no payments, no messages). To connect a
 * real service, implement `CareNetworkApi` (e.g. `httpApi.ts` calling
 * `import.meta.env.VITE_API_BASE_URL`), return it below, and set
 * `demoControls` to `null`; no component needs to change.
 */
import type {
  CareNetworkApi,
  DemoControls,
} from '@/features/marketplace/api/contract'
import {
  mockApi,
  mockDemoControls,
} from '@/features/marketplace/api/mock/mockApi'

export const isSimulated = true

export const api: CareNetworkApi = mockApi

/** Demo-only abilities (persona switching, acting as the other party, reset). */
export const demoControls: DemoControls | null = isSimulated
  ? mockDemoControls
  : null

export { ApiError, isApiError } from '@/features/marketplace/api/contract'
export type * from '@/features/marketplace/api/types'
