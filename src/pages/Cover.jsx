import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useReducedMotion } from 'framer-motion'
import Compass from '../components/Compass'
import Stamp from '../components/Stamp'
import { OBJECTS } from '../components/Objects'
import { PLACES } from '../lib/places'
import { TONES, TONE_NAMES } from '../lib/tones'

// How far a gesture has to travel before it counts as "open it".
const TOUCH_PX = 50
const DRAG_PX = 70
const WHEEL_PX = 90
// A trackpad sends wheel events in a burst; anything slower than this is a
// new gesture rather than a continuation of the last one.
const WHEEL_WINDOW_MS = 400

// Stamp widths in px (multiples of ten); some lie on their side.
const SIZES = [70, 80, 90, 100, 110, 130]
const LABELS = ['one verse', 'with love', 'amoris', 'kept', 'à vous']

const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const pick = (list) => list[Math.floor(Math.random() * list.length)]

/** Stamps and keepsakes for the page: how many depends on how much room there is. */
function makeItems() {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const narrow = vw < 640
  const stampCount = narrow ? 3 : vw < 1000 ? 5 : Math.max(5, Math.min(8, Math.round((vw * vh) / 120000)))
  const objectCount = narrow ? 2 : vw < 1000 ? 3 : OBJECTS.length
  const shrink = narrow ? 0.75 : 1

  const keepsakes = shuffle(OBJECTS)
    .slice(0, objectCount)
    .map((o) => {
      const s = (0.85 + Math.random() * 0.3) * shrink
      return {
        key: 'obj-' + o.key,
        kind: 'object',
        Component: o.Component,
        w: Math.round(o.w * s),
        h: Math.round(o.h * s),
        tilt: Math.round((Math.random() * 12 - 6) * 10) / 10,
        bob: o.key === 'dove' || o.key === 'moon',
      }
    })

  const places = shuffle(PLACES)
  const tones = shuffle(TONE_NAMES)
  const stamps = Array.from({ length: stampCount }, (_, i) => {
    const w = pick(SIZES) * (narrow ? 0.8 : 1)
    const landscape = Math.random() < 0.3
    return {
      key: places[i].key,
      kind: 'stamp',
      place: places[i],
      tone: TONES[tones[i % tones.length]],
      label: pick(LABELS),
      w: Math.round((landscape ? w * 1.3 : w) / 10) * 10,
      h: Math.round((landscape ? w : w * 1.25) / 10) * 10,
      tilt: Math.round((Math.random() * 16 - 8) * 10) / 10,
    }
  })

  // The keepsakes are bigger and fewer, so they choose their spots first.
  return [...keepsakes, ...stamps]
}

const overlaps = (a, b, gap) =>
  a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y

/** Drop each stamp somewhere free: on the page, clear of the title block and of each other. */
function scatterAround(items, card) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const keepOut = { x: card.left, y: card.top, w: card.width, h: card.height }
  const placed = []
  items.forEach((stamp) => {
    for (let attempt = 0; attempt < 120; attempt += 1) {
      const spot = {
        x: 10 + Math.random() * Math.max(0, vw - stamp.w - 20),
        y: 10 + Math.random() * Math.max(0, vh - stamp.h - 20),
        w: stamp.w,
        h: stamp.h,
      }
      if (overlaps(spot, keepOut, 26)) continue
      if (placed.some((p) => overlaps(spot, p, 14))) continue
      placed.push({ ...spot, key: stamp.key })
      return
    }
  })
  return placed
}

/**
 * The front door: a map's title block, with the line the whole archive began from. A swipe up —
 * trackpad, touch, a dragged mouse, an arrow key or the cue itself — lifts it away and opens the
 * archive beneath.
 */
export default function Cover() {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [leaving, setLeaving] = useState(false)
  const rootRef = useRef(null)
  const cardRef = useRef(null)
  const [items] = useState(makeItems)
  const [spots, setSpots] = useState([])

  const open = useCallback(() => setLeaving((already) => already || true), [])

  // The title block settles onto the map, one part after another.
  useLayoutEffect(() => {
    if (reduceMotion) return undefined
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, { opacity: 0, scale: 0.96, duration: 1.2, ease: 'power3.out' })
      gsap.from('[data-reveal]', { opacity: 0, y: 16, duration: 0.9, stagger: 0.14, delay: 0.3, ease: 'power2.out' })
    }, rootRef)
    return () => ctx.revert()
  }, [reduceMotion])

  // The stamps are dropped once the title block has its size, and again if the window changes.
  useLayoutEffect(() => {
    const place = () => setSpots(scatterAround(items, cardRef.current.getBoundingClientRect()))
    place()
    let timer
    const onResize = () => {
      clearTimeout(timer)
      timer = setTimeout(place, 200)
    }
    window.addEventListener('resize', onResize)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [items])

  const anySpots = spots.length > 0
  useEffect(() => {
    if (!anySpots || reduceMotion) return undefined
    const ctx = gsap.context(() => {
      gsap.from('[data-dropped]', { opacity: 0, scale: 1.12, duration: 0.9, stagger: 0.12, delay: 0.5, ease: 'power2.out' })
    }, rootRef)
    return () => ctx.revert()
  }, [anySpots, reduceMotion])

  // The sheet lifts away first; the route only changes once it has gone, so the archive is never
  // revealed mid-slide.
  useEffect(() => {
    if (!leaving) return undefined
    const go = () => navigate('/archive')
    if (reduceMotion) {
      go()
      return undefined
    }
    const tl = gsap.timeline({ onComplete: go })
    tl.to(cardRef.current, { y: -40, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0).to(
      rootRef.current,
      { yPercent: -100, duration: 0.9, ease: 'power4.inOut' },
      0.15,
    )
    return () => tl.kill()
  }, [leaving, navigate, reduceMotion])

  useEffect(() => {
    if (leaving) return undefined

    let touchStart = null
    let dragStart = null
    let wheelTravel = 0
    let wheelReset

    // Either direction counts. There is nothing to scroll here, so any deliberate vertical
    // gesture means "go in" — and trackpads disagree about which way is up depending on the
    // machine's scroll setting.
    const onWheel = (e) => {
      wheelTravel += Math.abs(e.deltaY)
      clearTimeout(wheelReset)
      wheelReset = setTimeout(() => {
        wheelTravel = 0
      }, WHEEL_WINDOW_MS)
      if (wheelTravel > WHEEL_PX) open()
    }

    const onTouchStart = (e) => {
      touchStart = e.touches[0].clientY
    }
    const onTouchEnd = (e) => {
      if (touchStart == null) return
      const dy = e.changedTouches[0].clientY - touchStart
      touchStart = null
      if (dy < -TOUCH_PX) open()
    }

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse') dragStart = e.clientY
    }
    const onPointerUp = (e) => {
      if (dragStart == null) return
      const dy = e.clientY - dragStart
      dragStart = null
      if (dy < -DRAG_PX) open()
    }

    const onKey = (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageDown', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        open()
      }
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('keydown', onKey)

    return () => {
      clearTimeout(wheelReset)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('keydown', onKey)
    }
  }, [leaving, open])

  return (
    <div
      ref={rootRef}
      className="atlas-ground fixed inset-0 z-50 flex touch-none flex-col items-center justify-center overflow-hidden px-5 py-8"
    >
      {/* Stamps and keepsakes dropped on the map, clear of the title block */}
      {spots.map((spot) => {
        const item = items.find((it) => it.key === spot.key)
        return (
          <div
            key={spot.key}
            data-dropped
            aria-hidden="true"
            className="absolute z-0"
            style={{ left: spot.x, top: spot.y }}
          >
            {item.kind === 'stamp' ? (
              <Stamp
                place={item.place}
                w={item.w}
                h={item.h}
                tone={item.tone}
                label={item.label}
                style={{ transform: `rotate(${item.tilt}deg)` }}
              />
            ) : (
              <div style={{ width: item.w, height: item.h, transform: `rotate(${item.tilt}deg)` }}>
                <item.Component className={'block h-full w-full ' + (item.bob ? 'bob' : '')} />
              </div>
            )}
          </div>
        )
      })}

      <div ref={cardRef} className="cartouche z-10 w-full max-w-[780px] px-6 py-9 text-center sm:px-14 sm:py-11">
        <Compass className="absolute -top-10 -right-6 h-24 w-24 text-graphite/80 sm:-top-12 sm:-right-9 sm:h-32 sm:w-32" />

        <p data-reveal className="font-sans text-[10px] tracking-[0.34em] text-umber uppercase sm:text-[11px]">
          An atlas of verses &middot; kept in any tongue
        </p>

        <h1
          data-reveal
          className="font-title mt-4 text-[clamp(2.3rem,8vw,4.8rem)] leading-none tracking-[0.06em] text-graphite"
        >
          Lingua Amoris
        </h1>

        <p
          data-reveal
          className="font-serif mx-auto mt-5 max-w-[34rem] text-balance text-[clamp(1.15rem,2.7vw,1.65rem)] leading-snug text-graphite italic"
        >
          &laquo; Il n&rsquo;y a qu&rsquo;un bonheur dans la vie, c&rsquo;est d&rsquo;aimer et d&rsquo;&ecirc;tre aim&eacute;. &raquo;
        </p>
        <p data-reveal className="font-hand mt-2 text-balance text-[1.45rem] leading-tight text-umber">
          There is only one happiness in this life: to love and be loved.
        </p>
        <p data-reveal className="font-sans mt-2 text-[10.5px] tracking-[0.28em] text-umber uppercase">
          &mdash; George Sand
        </p>

        <button
          data-reveal
          type="button"
          onClick={open}
          className="font-hand mt-7 inline-block rounded-[3px_8px_4px_7px] px-5 py-2 text-[1.5rem] leading-none text-umber transition-colors duration-300 hover:text-graphite focus-visible:outline-graphite"
        >
          swipe up to open <span className="nudge inline-block">&uarr;</span>
        </button>

        {/* A scale bar, as every honest map has */}
        <div data-reveal aria-hidden="true" className="mx-auto mt-5 flex w-fit flex-col items-center [@media(max-height:760px)]:hidden">
          <div className="flex h-1.5 w-40 border border-graphite/70">
            <span className="flex-1 bg-graphite/70" />
            <span className="flex-1" />
            <span className="flex-1 bg-graphite/70" />
            <span className="flex-1" />
          </div>
          <p className="font-sans mt-1.5 text-[9px] tracking-[0.3em] text-umber uppercase">
            scale: one verse to one heart
          </p>
        </div>
      </div>
    </div>
  )
}
