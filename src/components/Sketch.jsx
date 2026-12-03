import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from 'framer-motion'
import { coverRect, sketchOf } from '../lib/pencil'
import { placeByKey } from '../lib/places'

const SHAPES = {
  arch: 'rounded-t-[999px]',
  round: 'rounded-full',
  plate: '',
}

/** Paint part of a finished drawing into a fresh canvas, ready to lay over another. */
function paint(base, aspect, focus, feather, soften) {
  const width = 600
  const height = Math.round(width / aspect)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.className = 'lyr'
  canvas.dataset.feather = feather
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  if (soften) ctx.filter = 'blur(1.2px)'
  const r = coverRect(base, aspect, focus.fx, focus.fy, focus.zoom)
  ctx.drawImage(base, r.sx, r.sy, r.sw, r.sh, 0, 0, width, height)
  return canvas
}

/**
 * A picture drawn after a real place: a faint ghost drawing of one place with a darker pencil
 * study of another over it, cropped to an arch, a plate or a round medallion. Both layers are
 * sketched in by a soft sweep once they are ready. Until then it is simply blank paper, and if a
 * drawing cannot be made the paper stays blank — nothing else on the page depends on it.
 */
export default function Sketch({
  place,
  aspect = 1,
  shape = 'plate',
  feather = 'none',
  zoomBy = 1,
  delay = 0,
  fill = false,
  className = '',
}) {
  const reduce = useReducedMotion()
  const backRef = useRef(null)
  const frontRef = useRef(null)
  const surveyRef = useRef(null)

  useEffect(() => {
    let alive = true
    const ghostPlace = placeByKey(place.ghost)
    const back = backRef.current
    const front = frontRef.current

    Promise.all([ghostPlace ? sketchOf(ghostPlace, 'ghost') : null, sketchOf(place, 'dark')])
      .then(([ghostBase, darkBase]) => {
        if (!alive) return
        surveyRef.current?.setAttribute('data-done', '')
        back.replaceChildren()
        front.replaceChildren()
        if (ghostBase) {
          back.append(
            paint(ghostBase, aspect, { fx: 0.5, fy: 0.5, zoom: 1.2 * zoomBy }, 'none', true),
          )
        }
        front.append(
          paint(darkBase, aspect, { fx: place.fx, fy: place.fy, zoom: place.zoom * zoomBy }, feather, false),
        )
        if (reduce) {
          gsap.set([back, front], { '--p': 100 })
          return
        }
        gsap.fromTo(back, { '--p': -14 }, { '--p': 100, duration: 2, delay, ease: 'power1.inOut' })
        gsap.fromTo(front, { '--p': -14 }, { '--p': 100, duration: 2.4, delay: delay + 0.7, ease: 'power1.inOut' })
      })
      .catch(() => {
        /* the paper just stays blank */
      })

    return () => {
      alive = false
      gsap.killTweensOf([back, front])
    }
  }, [place, aspect, feather, zoomBy, delay, reduce])

  return (
    <div
      aria-hidden="true"
      className={'relative overflow-hidden ' + SHAPES[shape] + (fill ? ' h-full w-full ' : ' ') + className}
      style={fill ? undefined : { aspectRatio: aspect }}
    >
      <div ref={surveyRef} className="survey absolute inset-0" />
      <div ref={backRef} className="wipe absolute inset-0" style={{ '--p': -14 }} />
      <div ref={frontRef} className="wipe absolute inset-0" style={{ '--p': -14 }} />
      {/* A ruled pencil frame, so a pale sky still has an edge */}
      {shape !== 'plate' && !fill && (
        <div className={'pointer-events-none absolute inset-0 border border-graphite/35 ' + SHAPES[shape]} />
      )}
    </div>
  )
}
