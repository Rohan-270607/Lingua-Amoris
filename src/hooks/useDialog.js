import { useEffect, useRef } from 'react'

/** Escape closes, Tab stays inside, the page behind holds still, and focus goes back where it was. */
export function useDialog(onClose) {
  const ref = useRef(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const opener = document.activeElement
    ref.current?.focus({ preventScroll: true })
    const key = (e) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab' || !ref.current) return
      const all = [...ref.current.querySelectorAll('button, a[href], input, textarea, select')].filter((n) => !n.disabled)
      if (!all.length) return
      const [first, last] = [all[0], all.at(-1)]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', key)
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', key)
      root.style.overflow = before
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [])
  return ref
}
