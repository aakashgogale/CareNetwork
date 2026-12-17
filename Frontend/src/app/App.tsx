import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'

import { QueryProvider } from '@/app/providers/QueryProvider'
import { prefetchPages, router } from '@/app/router'

export function App() {
  useEffect(prefetchPages, [])

  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  )
}
