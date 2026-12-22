import { useEffect, useRef } from 'react'

/** Swipe up, scroll, drag, or press an arrow: any deliberate gesture opens the cover. */
export function useOpenGesture(open, enabled = true) {
  const ref = useRef(open)
  ref.current = open
  useEffect(() => {
    if (!enabled) return undefined
    let y = null
    let travel = 0
    let t
    const fire = () => ref.current()
    const wheel = (e) => {
      travel += Math.abs(e.deltaY)
      clearTimeout(t)
      t = setTimeout(() => (travel = 0), 400)
      if (travel > 90) fire()
    }
    const down = (e) => (y = e.touches ? e.touches[0].clientY : e.clientY)
    const up = (e) => {
      if (y == null) return
      const end = e.changedTouches ? e.changedTouches[0].clientY : e.clientY
      if (end - y < -55) fire()
      y = null
    }
    const key = (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageDown'].includes(e.key)) {
        e.preventDefault()
        fire()
      }
    }
    const on = [['wheel', wheel], ['touchstart', down], ['touchend', up], ['mousedown', down], ['mouseup', up], ['keydown', key]]
    on.forEach(([name, fn]) => window.addEventListener(name, fn, { passive: name !== 'keydown' }))
    return () => {
      clearTimeout(t)
      on.forEach(([name, fn]) => window.removeEventListener(name, fn))
    }
  }, [enabled])
}
