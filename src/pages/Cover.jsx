import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useReducedMotion } from 'framer-motion'
import Compass from '../components/Compass'
import Sketch from '../components/Sketch'
import { placeByKey } from '../lib/places'

// How far a gesture has to travel before it counts as "open it".
const TOUCH_PX = 50
const DRAG_PX = 70
const WHEEL_PX = 90
// A trackpad sends wheel events in a burst; anything slower than this is a
// new gesture rather than a continuation of the last one.
const WHEEL_WINDOW_MS = 400

const VIGNETTES = ['jalmahal', 'templeamour', 'kintai']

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
      <div ref={cardRef} className="cartouche w-full max-w-[780px] px-6 py-9 text-center sm:px-14 sm:py-11">
        <Compass className="absolute -top-10 -right-6 h-24 w-24 text-graphite/80 sm:-top-12 sm:-right-9 sm:h-32 sm:w-32" />

        <h1
          data-reveal
          className="font-title text-[clamp(2.3rem,8vw,4.8rem)] leading-none tracking-[0.06em] text-graphite"
        >
          Lingua Amoris
        </h1>

        <p
          data-reveal
          className="font-serif mx-auto mt-5 max-w-[34rem] text-[clamp(1.15rem,2.7vw,1.65rem)] leading-snug text-graphite italic"
        >
          &laquo; Il n&rsquo;y a qu&rsquo;un bonheur dans la vie, c&rsquo;est d&rsquo;aimer et d&rsquo;&ecirc;tre aim&eacute;. &raquo;
        </p>
        <p data-reveal className="font-hand mt-2 text-[1.45rem] leading-tight text-umber">
          There is only one happiness in this life: to love and be loved.
          <span className="font-sans ml-2 text-[11px] tracking-[0.24em] uppercase">&mdash; George Sand</span>
        </p>

        <div
          data-reveal
          className="mt-7 grid grid-cols-3 gap-3 sm:gap-5 [@media(max-height:680px)]:hidden"
        >
          {VIGNETTES.map((key, i) => (
            <div key={key} className="plate p-1.5 sm:p-2">
              <Sketch place={placeByKey(key)} aspect={1.1} feather="vignette" delay={0.4 + i * 0.3} />
            </div>
          ))}
        </div>

        <button
          data-reveal
          type="button"
          onClick={open}
          className="font-hand mt-7 inline-block rounded-[3px_8px_4px_7px] px-5 py-2 text-[1.5rem] leading-none text-umber transition-colors duration-300 hover:text-graphite focus-visible:outline-graphite"
        >
          swipe up to open &uarr;
        </button>
      </div>
    </div>
  )
}
