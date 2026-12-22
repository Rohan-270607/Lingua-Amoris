import { useEffect, useRef, useState } from 'react'
import { reduced } from '../../hooks/useMedia'
import { UNTIES, createRibbon } from '../../lib/ribbon'

/** The ribbon round the book. `loose` unties it and draws it away; without it, it ties itself again. */
export default function Ribbon({ loose }) {
  const canvas = useRef(null)
  const at = useRef(loose ? 1 : 0)
  const [cloth, setCloth] = useState(null)
  const [plain, setPlain] = useState(false)

  useEffect(() => {
    const made = createRibbon(canvas.current)
    if (made) setCloth(made)
    else setPlain(true)
  }, [])

  useEffect(() => {
    if (!cloth || plain) return
    const goal = loose ? 1 : 0
    let frame
    let last
    const show = () => (cloth.lost() ? setPlain(true) : cloth.draw(at.current))
    const step = (now) => {
      const gap = reduced() ? 1 : Math.min(40, now - (last ?? now)) / (loose ? UNTIES : UNTIES * 0.8)
      last = now
      at.current = goal ? Math.min(1, at.current + gap) : Math.max(0, at.current - gap)
      show()
      if (at.current !== goal) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    const size = new ResizeObserver(show)
    size.observe(canvas.current)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
    }
  }, [cloth, loose, plain])

  return (
    <div className="bk-ribbon" data-plain={plain || undefined} aria-hidden="true">
      <canvas ref={canvas} hidden={plain} />
      {plain && <><i /><i /></>}
    </div>
  )
}
