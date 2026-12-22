import { useEffect, useRef } from 'react'
import { Cut } from '../pictures'
import { reduced } from '../../hooks/useMedia'
import { dried } from '../../lib/dry'
import { ROSES } from '../../lib/roses'

/** A rose as dry as its `age` (0 fresh, 1 old). When the age changes, one state melts into the next. */
export function Dried({ n, age, alt = '' }) {
  const canvas = useRef(null)
  const shown = useRef(null)
  const near = Math.round(age * 25) / 25

  useEffect(() => {
    const el = canvas.current
    let gone = false
    let frame
    const tall = Math.min(640, Math.max(160, Math.ceil((el.clientHeight * Math.min(2, window.devicePixelRatio || 1)) / 80) * 80))
    dried(n, near, tall).then((next) => {
      if (gone) return
      const old = shown.current?.n === n ? shown.current.pic : null
      shown.current = { n, pic: next }
      const c = el.getContext('2d')
      Object.assign(el, { width: next.width, height: next.height })
      el.dataset.done = ''
      const began = performance.now()
      const step = (now) => {
        const t = old && !reduced() ? Math.min(1, Math.max(0, now - began) / 1800) : 1
        c.clearRect(0, 0, el.width, el.height)
        if (t < 1) c.drawImage(old, 0, 0, el.width, el.height)
        c.globalAlpha = t * t * (3 - 2 * t)
        c.drawImage(next, 0, 0)
        c.globalAlpha = 1
        if (t < 1) frame = requestAnimationFrame(step)
      }
      step(began)
    }).catch(() => {})
    return () => {
      gone = true
      cancelAnimationFrame(frame)
    }
  }, [n, near])

  return <canvas ref={canvas} className="bk-dried" {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })} />
}

/** A pressed rose held down with a paper strap. As it dries it stains the page under it. */
export default function Pressed({ n, age }) {
  return (
    <span className="bk-pressed" style={{ '--age': age.toFixed(3) }}>
      <Cut p={ROSES[n]} className="bk-stain" aria-hidden="true" /><Dried n={n} age={age} alt={ROSES[n].name} /><i className="bk-strap" />
    </span>
  )
}
