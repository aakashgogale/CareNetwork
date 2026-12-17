import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'

import { api } from '@/features/marketplace/api'
import {
  marketplaceKeys,
  shouldRetry,
} from '@/features/marketplace/hooks/queries'

function createClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  })
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createClient)

  // Changes made in another tab (or pushed by a backend) refresh what's on screen.
  useEffect(
    () =>
      api.subscribe(
        () => void client.invalidateQueries({ queryKey: marketplaceKeys.all }),
      ),
    [client],
  )

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
