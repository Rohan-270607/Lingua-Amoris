import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useReducedMotion } from 'framer-motion'
import Compass from '../components/Compass'
import Sketch from '../components/Sketch'
import { PLACES } from '../lib/places'

// How far a gesture has to travel before it counts as "open it".
const TOUCH_PX = 50
const DRAG_PX = 70
const WHEEL_PX = 90
// A trackpad sends wheel events in a burst; anything slower than this is a
// new gesture rather than a continuation of the last one.
const WHEEL_WINDOW_MS = 400

// Spots around the page where a drawing may be dropped, as a share of the screen. Side spots
// only make sense when there is room beside the title block.
const SPOTS = [
  { top: '5%', left: '4%' },
  { top: '7%', right: '7%' },
  { bottom: '6%', left: '8%' },
  { bottom: '4%', right: '5%' },
  { top: '36%', left: '2%', side: true },
  { top: '46%', right: '2%', side: true },
  { bottom: '2%', left: '40%' },
  { top: '2%', left: '38%' },
]
const ASPECTS = [1.1, 0.85, 1.3]

const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Three drawings of three places, dropped somewhere different on every visit. */
function scatter() {
  const narrow = typeof window !== 'undefined' && window.innerWidth < 900
  const spots = shuffle(SPOTS.filter((s) => !(narrow && s.side))).slice(0, 3)
  const places = shuffle(PLACES).slice(0, 3)
  return spots.map(({ side, ...spot }, i) => ({
    place: places[i],
    spot,
    tilt: Math.round((Math.random() * 14 - 7) * 10) / 10,
    scale: 0.8 + Math.random() * 0.4,
    aspect: ASPECTS[Math.floor(Math.random() * ASPECTS.length)],
  }))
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
  const [dropped] = useState(scatter)

  const open = useCallback(() => setLeaving((already) => already || true), [])

  // The title block settles onto the map, one part after another.
  useLayoutEffect(() => {
    if (reduceMotion) return undefined
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, { opacity: 0, scale: 0.96, duration: 1.2, ease: 'power3.out' })
      gsap.from('[data-dropped]', { opacity: 0, scale: 1.08, duration: 1.1, stagger: 0.2, delay: 0.5, ease: 'power2.out' })
      gsap.from('[data-reveal]', { opacity: 0, y: 16, duration: 0.9, stagger: 0.14, delay: 0.3, ease: 'power2.out' })
    }, rootRef)
    return () => ctx.revert()
  }, [reduceMotion])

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
      {/* Drawings dropped on the map, partly under the title block so they never cover the words */}
      {dropped.map(({ place, spot, tilt, scale, aspect }, i) => (
        <div
          key={place.key}
          data-dropped
          aria-hidden="true"
          className="absolute z-0"
          style={{ ...spot, width: `calc(clamp(100px, 18vw, 230px) * ${scale})` }}
        >
          <div className="plate p-1.5 sm:p-2" style={{ transform: `rotate(${tilt}deg)` }}>
            <Sketch place={place} aspect={aspect} feather="vignette" delay={0.6 + i * 0.35} />
          </div>
        </div>
      ))}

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
