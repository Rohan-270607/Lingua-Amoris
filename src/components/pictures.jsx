import { useEffect, useRef, useState } from 'react'
import { cut } from '../lib/cut'
import { paint, paintLeaf } from '../lib/mural'

/** One rose, cut out of its page. */
export function Cut({ p, alt = '', className = '', style, ...rest }) {
  const [got, setGot] = useState(null)
  useEffect(() => {
    let on = true
    setGot(null)
    cut(p).then((r) => on && setGot(r))
    return () => {
      on = false
    }
  }, [p])
  if (!got) return <span className={'cut cut-wait ' + className} style={style} />
  return <img src={got.url} width={got.w} height={got.h} alt={alt} className={'cut ' + className} style={style} draggable={false} {...rest} />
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

/** One painted rose, standing free. */
export function Bloom({ rose, style }) {
  const ref = useRef(null)
  useEffect(() => {
    let on = true
    paint(rose).then((pic) => {
      const el = ref.current
      if (!on || !pic || !el) return
      el.width = pic.width
      el.height = pic.height
      el.getContext('2d').drawImage(pic, 0, 0)
      el.dataset.done = ''
    })
    return () => {
      on = false
    }
  }, [rose])
  return <canvas ref={ref} style={style} />
}
