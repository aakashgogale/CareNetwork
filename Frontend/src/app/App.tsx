import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'

import { prefetchPages, router } from '@/app/router'

export function App() {
  useEffect(prefetchPages, [])

  return <RouterProvider router={router} />
}
