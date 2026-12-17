import { useEffect } from 'react'

/** Sets the tab title for the current page ("Title | CareNetwork"). */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    if (title) document.title = `${title} | CareNetwork`
  }, [title])
}
