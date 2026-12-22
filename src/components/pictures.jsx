import { useEffect, useRef, useState } from 'react'
import { reduced } from '../hooks/useMedia'
import { HIB_OPENS, createBloom } from '../lib/bloom'
import { NIGHT, NIGHT_SMALL, paintLeaf, paintNight } from '../lib/mural'
import { hibiscusUrl, indexOf, needsBig, picture, roseSize, roseUrl } from '../lib/pictures'

/** One rose, cut out of its page. */
export function Cut({ p, alt = '', className = '', ...rest }) {
  const i = indexOf(p)
  const [w, h] = roseSize(i)
  return <img src={roseUrl(i, 'cut')} width={w} height={h} alt={alt} className={'cut ' + className} decoding="async" draggable={false} {...rest} />
}

/** A photograph filling the box it sits in, without the edges its `crop` leaves out. */
export function Cropped({ p, className = '' }) {
  const [t, r, b, l] = p.crop
  const [w, h] = [100 - l - r, 100 - t - b]
  return (
    <img
      src={p.src} alt="" className={className} decoding="async" referrerPolicy="no-referrer" draggable={false}
      style={{ position: 'absolute', width: 1e4 / w + '%', height: 1e4 / h + '%', left: (-l * 100) / w + '%', top: (-t * 100) / h + '%' }}
    />
  )
}

/** One stretch of the mural, painted at the size it is shown and only once it is nearly in view. */
export function Painting({ at = 0, sprigs, seed = at, behind = false, className = '' }) {
  const ref = useRef(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const el = ref.current
    let on = true
    let near = false
    let size = ''
    let wait
    const go = async () => {
      const [cw, ch] = [el.clientWidth, el.clientHeight]
      if (!near || !cw || !ch || size === cw + 'x' + ch) return
      size = cw + 'x' + ch
      const k = Math.min(2, window.devicePixelRatio || 1)
      const [w, h] = [Math.round(cw * k), Math.round(ch * k)]
      const s = Object.assign(document.createElement('canvas'), { width: w, height: h })
      await paintLeaf(s.getContext('2d'), { at, w, h, sprigs, seed, behind })
      if (!on || size !== cw + 'x' + ch) return
      el.width = w
      el.height = h
      el.getContext('2d').drawImage(s, 0, 0)
      setDone(true)
    }
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting
      go()
    }, { rootMargin: '0px 900px' })
    const ro = new ResizeObserver(() => {
      clearTimeout(wait)
      wait = setTimeout(go, size ? 180 : 0)
    })
    io.observe(el)
    ro.observe(el)
    return () => {
      on = false
      clearTimeout(wait)
      io.disconnect()
      ro.disconnect()
    }
  }, [at, sprigs, seed, behind])
  return <canvas ref={ref} className={'rs-paint ' + className} data-done={done || undefined} aria-hidden="true" />
}

/**
 * One painted rose, standing free, `tall` CSS pixels high. The small picture shows as soon as it is
 * here; where that would look soft, the large one takes its place once it has arrived.
 */
export function Bloom({ rose, tall, style }) {
  const [w, h] = roseSize(rose)
  const small = roseUrl(rose, 'painted')
  const [src, setSrc] = useState(small)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done || !needsBig(tall * Math.min(2, window.devicePixelRatio || 1))) return undefined
    let on = true
    const big = roseUrl(rose, 'painted', true)
    picture(big).then(() => on && setSrc(big)).catch(() => {})
    return () => {
      on = false
    }
  }, [rose, tall, done])
  return <img src={src} width={w} height={h} alt="" style={style} data-done={done || undefined} draggable={false} fetchPriority="high" onLoad={() => setDone(true)} />
}

/** Roses after dark, behind a page. Without `sprigs` they grow in from its two lower corners. */
export function Night({ sprigs, strength, className = '' }) {
  const ref = useRef(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const el = ref.current
    let on = true
    let size = ''
    let wait
    const go = async () => {
      const [cw, ch] = [el.clientWidth, el.clientHeight]
      if (!cw || !ch || size === cw + 'x' + ch) return
      size = cw + 'x' + ch
      const k = Math.min(1.5, window.devicePixelRatio || 1)
      const s = Object.assign(document.createElement('canvas'), { width: Math.round(cw * k), height: Math.round(ch * k) })
      await paintNight(s.getContext('2d'), { w: s.width, h: s.height, strength, sprigs: sprigs ?? (cw < 760 ? NIGHT_SMALL : NIGHT) })
      if (!on || size !== cw + 'x' + ch) return
      el.width = s.width
      el.height = s.height
      el.getContext('2d').drawImage(s, 0, 0)
      setDone(true)
    }
    const ro = new ResizeObserver(() => {
      clearTimeout(wait)
      wait = setTimeout(go, size ? 180 : 0)
    })
    ro.observe(el)
    return () => {
      on = false
      clearTimeout(wait)
      ro.disconnect()
    }
  }, [sprigs, strength])
  return <canvas ref={ref} className={'night ' + className} data-done={done || undefined} aria-hidden="true" />
}

/** The open hibiscus, small: it stands for the letter. */
export const Hibiscus = ({ className = '' }) => <img src={hibiscusUrl('flower')} width="176" height="159" alt="" className={className} draggable={false} />

const HIB_PARTS = ['petal-0', 'petal-1', 'petal-2', 'petal-3', 'cup', 'column']
const between = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)))

/**
 * The hibiscus on its stem. `open` lets the bud flower, and closes it again. The painted bud lies on
 * top until the moving one has loosened; where that can't be drawn, the bud fades into the blossom.
 */
export function HibiscusPlant({ open }) {
  const canvas = useRef(null)
  const bud = useRef(null)
  const at = useRef(open ? 1 : 0)
  const [bloom, setBloom] = useState(null)
  const [plain, setPlain] = useState(false)

  useEffect(() => {
    let gone = false
    Promise.all(HIB_PARTS.map((name) => picture(hibiscusUrl(name))))
      .then((parts) => {
        if (gone) return
        const made = createBloom(canvas.current, parts)
        made?.draw(0.3) // the first drawing is the slow one: have it over with before it is seen
        if (made) setBloom(made)
        else setPlain(true)
      })
      .catch(() => !gone && setPlain(true))
    return () => {
      gone = true
    }
  }, [])

  useEffect(() => {
    if (!bloom || plain) return
    const goal = open ? 1 : 0
    const long = open ? HIB_OPENS : 1700
    let frame
    let last
    const show = () => {
      const p = at.current
      if (bloom.lost()) return setPlain(true)
      bloom.draw(p)
      canvas.current.style.opacity = between(p, 0, 0.05)
      bud.current.style.opacity = 1 - between(p, 0.06, 0.2)
    }
    const step = (now) => {
      const gap = reduced() ? 1 : Math.min(40, now - (last ?? now)) / long
      last = now
      at.current = goal ? Math.min(1, at.current + gap) : Math.max(0, at.current - gap)
      show()
      if (at.current !== goal) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [bloom, open, plain])

  return (
    <div className="hib" aria-hidden="true" data-open={open || undefined} data-plain={plain || undefined}>
      <img src={hibiscusUrl('leaf')} alt="" className="hib-leaf" draggable={false} />
      <img src={hibiscusUrl('plant')} alt="" draggable={false} />
      {plain && ['petal-0', 'petal-1', 'petal-2', 'petal-3', 'column'].map((name) => (
        <img key={name} src={hibiscusUrl(name)} alt="" className="hib-petal" draggable={false} />
      ))}
      <canvas ref={canvas} hidden={plain} />
      <span className="hib-bud"><img ref={bud} src={hibiscusUrl('bud')} alt="" draggable={false} /></span>
    </div>
  )
}
