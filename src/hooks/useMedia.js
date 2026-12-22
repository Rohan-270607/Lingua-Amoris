import { useEffect, useState } from 'react'

export const reduced = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

export function useMedia(query) {
  const [on, setOn] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const change = () => setOn(m.matches)
    change()
    m.addEventListener('change', change)
    return () => m.removeEventListener('change', change)
  }, [query])
  return on
}
export const useNarrow = () => useMedia('(max-width: 860px)')
