import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import Hibiscus from './Hibiscus'
import { ENVELOPE, PAPER_BACK } from './parts'

const EDGE = 'rgba(111, 97, 68, 0.45)'

/**
 * The envelope, closed with a hibiscus instead of wax. Give the flower the right word and it
 * blooms open and lifts away; the flap turns back and the folded letter slides out. Arriving with
 * `sealing` plays it the other way: the letter slips back in, the flap closes and the flower
 * settles on it again.
 */
export default function SealedEnvelope({ onTry, onUnlock, sealing = false }) {
  const reduce = useReducedMotion()
  const scope = useRef(null)
  const ctx = useRef(null)
  const input = useRef(null)
  const [word, setWord] = useState('')
  const [wrong, setWrong] = useState(false)
  // The letter couldn't be reached (offline, or the database is asleep): not the same as wrong.
  const [trouble, setTrouble] = useState(false)
  const [phase, setPhase] = useState(sealing && !reduce ? 'sealing' : 'idle')

  useLayoutEffect(() => {
    ctx.current = gsap.context(() => {
      gsap.set('[data-petal], [data-column]', { svgOrigin: '100 100' })
    }, scope)
    if (sealing && !reduce) {
      ctx.current.add(() => {
        gsap.set('[data-flap]', { rotationX: 180, zIndex: 1, transformPerspective: 900 })
        gsap.set('[data-paper]', { yPercent: -52 })
        gsap.set('[data-flower]', { autoAlpha: 0, y: -40, scale: 1.15, rotation: 14 })
        gsap.set('[data-petal]', { rotation: 12, scale: 1.14 })
        gsap.set('[data-column]', { rotation: -6, scale: 1.1 })
        gsap
          .timeline({
            delay: 0.4,
            onComplete: () => {
              setPhase('idle')
              window.setTimeout(() => input.current?.focus(), 0)
            },
          })
          .to('[data-paper]', { yPercent: 0, duration: 0.85, ease: 'power2.inOut' })
          .to('[data-flap]', { rotationX: 90, duration: 0.28, ease: 'power1.in' }, '-=0.1')
          .set('[data-flap]', { zIndex: 4 })
          .to('[data-flap]', { rotationX: 0, duration: 0.3, ease: 'power1.out' })
          .to('[data-flower]', { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 0.7, ease: 'power2.out' })
          .to('[data-petal]', { rotation: 0, scale: 1, duration: 0.6, stagger: 0.05, ease: 'power2.inOut' }, '-=0.35')
          .to('[data-column]', { rotation: 0, scale: 1, duration: 0.5, ease: 'power2.inOut' }, '<')
      })
    }
    return () => ctx.current?.revert()
  }, [sealing, reduce])

  const open = () => {
    setPhase('opening')
    if (reduce) {
      window.setTimeout(onUnlock, 150)
      return
    }
    let done = false
    const finish = () => {
      if (done) return
      done = true
      onUnlock()
    }
    // If the page is hidden mid-way the animation pauses; never leave the letter stuck behind it.
    window.setTimeout(finish, 8000)

    ctx.current.add(() => {
      gsap.set('[data-flap]', { transformPerspective: 900 })
      gsap
        .timeline({ onComplete: finish })
        // the flower blooms open…
        .to('[data-petal]', { rotation: 12, scale: 1.14, duration: 0.75, stagger: 0.06, ease: 'power2.out' })
        .to('[data-column]', { rotation: -6, scale: 1.1, duration: 0.7, ease: 'power2.out' }, '<')
        .to('[data-chrome]', { autoAlpha: 0, y: 10, duration: 0.45 }, '<0.2')
        // …and lifts off the envelope
        .to('[data-flower]', { y: -40, scale: 1.15, rotation: 14, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, '+=0.15')
        // the flap turns back, and the letter slides out
        .to('[data-flap]', { rotationX: 90, duration: 0.3, ease: 'power1.in' }, '-=0.2')
        .set('[data-flap]', { zIndex: 1 })
        .to('[data-flap]', { rotationX: 180, duration: 0.35, ease: 'power1.out' })
        .to('[data-paper]', { yPercent: -52, duration: 0.95, ease: 'power2.out' }, '-=0.1')
        // the envelope is set aside
        .to('[data-shell]', { y: 80, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, '+=0.1')
        .to('[data-paper]', { yPercent: -66, scale: 1.1, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, '<0.12')
    })
  }

  const reject = () => {
    setWrong(true)
    window.setTimeout(() => {
      setWord('')
      input.current?.focus()
    }, reduce ? 0 : 650)
    if (reduce) return
    ctx.current.add(() => {
      gsap
        .timeline()
        // the flower flinches closed and shivers
        .to('[data-petal]', { scale: 0.88, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.inOut' }, 0)
        .to('[data-flower]', { keyframes: { rotation: [0, -8, 6, -4, 2, 0] }, duration: 0.6, ease: 'none' }, 0)
        .to('[data-field]', { keyframes: { x: [0, -8, 7, -5, 3, 0] }, duration: 0.45, ease: 'none' }, 0)
    })
  }

  // The password is checked by the database, never here: the site's code doesn't contain it.
  const submit = async (event) => {
    event.preventDefault()
    if (phase !== 'idle' || !word.trim()) return
    setPhase('checking')
    setWrong(false)
    setTrouble(false)
    let right = false
    try {
      right = await onTry(word.trim())
    } catch {
      setPhase('idle')
      setTrouble(true)
      window.setTimeout(() => input.current?.focus(), 0)
      return
    }
    if (right) {
      open()
    } else {
      setPhase('idle')
      reject()
    }
  }

  const busy = phase !== 'idle'

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto flex flex-col items-center text-center"
    >
      <div ref={scope} className="flex flex-col items-center">
        <div className="relative mt-20 w-[min(86vw,420px)] sm:mt-24">
          <div data-env className="relative aspect-[10/7]" style={{ perspective: 1100 }}>
            {/* the inside of the envelope, and the shadow it casts */}
            <div
              data-shell
              className="absolute inset-0 z-[1] rounded-[2px] border"
              style={{
                ...ENVELOPE.inside,
                borderColor: EDGE,
                boxShadow: '0 1px 1px rgba(70, 50, 20, 0.1), 0 12px 22px -16px rgba(70, 50, 20, 0.4)',
              }}
            />

            {/* the folded letter waiting inside */}
            <div data-paper className="absolute inset-x-[7%] top-[6%] z-[2] h-[80%] rounded-[1px]" style={PAPER_BACK}>
              <span className="font-script absolute inset-x-0 top-[12%] text-center text-[clamp(1.5rem,5.4vw,2rem)] leading-none text-burgundy/80">
                for you
              </span>
              <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-[rgba(111,97,68,0.18)]" />
            </div>

            {/* the front pocket, cut in a V where the flap closes over it */}
            <div
              data-shell
              className="absolute inset-0 z-[3]"
              style={{ ...ENVELOPE.front, clipPath: 'polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)' }}
            >
              <svg viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <g fill="none" stroke={EDGE} strokeWidth="1" vectorEffect="non-scaling-stroke">
                  <path d="M0 70 L44 40 M100 70 L56 40" vectorEffect="non-scaling-stroke" />
                  <path d="M0 0 L50 37.8 L100 0 M0 0 V70 H100 V0" vectorEffect="non-scaling-stroke" />
                </g>
              </svg>
              <p className="font-script absolute inset-x-0 bottom-[11%] text-[clamp(1.4rem,5.6vw,2rem)] leading-none text-graphite/75">
                for you, and no one else
              </p>
            </div>

            {/* the flap */}
            <div
              data-shell
              data-flap
              className="absolute inset-x-0 top-0 z-[4] h-[58%]"
              style={{ ...ENVELOPE.flap, transformOrigin: '50% 0%', clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <path d="M0 0 L50 100 L100 0" fill="none" stroke={EDGE} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>

            {/* the hibiscus that keeps it closed */}
            <div data-flower className="absolute top-[56%] left-1/2 z-[6] w-[36%] -translate-x-1/2 -translate-y-1/2">
              <Hibiscus className="block h-auto w-full" />
            </div>
          </div>
        </div>

        <div data-chrome className="mt-10 flex flex-col items-center">
          <h1 className="font-title text-[clamp(1.5rem,5vw,2rem)] leading-none tracking-[0.06em] text-graphite">
            A letter, sealed
          </h1>
          <p className="font-serif mt-2 max-w-[22rem] text-[1.05rem] text-umber italic">
            Tell the hibiscus the password, and it will open.
          </p>

          <form onSubmit={submit} aria-label="Password for the letter" className="mt-6 flex flex-col items-center">
            <div data-field className="flex items-end gap-3">
              <label className="sr-only" htmlFor="letter-password">
                Password
              </label>
              <input
                id="letter-password"
                ref={input}
                type="password"
                value={word}
                onChange={(e) => {
                  setWrong(false)
                  setTrouble(false)
                  setWord(e.target.value)
                }}
                // The password is digits for now, so phones show the number pad.
                inputMode="numeric"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="password"
                disabled={busy}
                autoFocus={!busy}
                className={
                  'font-title w-44 border-0 border-b bg-transparent px-1 pb-1 text-center text-[1.6rem] tracking-[0.3em] text-graphite placeholder:font-serif placeholder:text-[1.05rem] placeholder:tracking-normal placeholder:text-umber/60 placeholder:italic focus:outline-none disabled:opacity-60 ' +
                  (wrong ? 'border-burgundy' : 'border-graphite/40 focus:border-graphite')
                }
              />
              <button
                type="submit"
                disabled={busy}
                className="font-hand rounded-[3px_8px_4px_7px] bg-graphite px-4 py-2 text-[1.3rem] leading-none text-parch-2 transition-colors duration-300 hover:bg-burgundy disabled:opacity-60"
              >
                Open
              </button>
            </div>
            <p role="status" className="font-hand mt-4 h-7 text-[1.4rem] leading-none text-burgundy">
              {wrong
                ? 'That is not the word.'
                : trouble
                  ? 'The letter can’t be reached just now. Try again.'
                  : {
                      checking: 'The hibiscus is listening…',
                      opening: 'The hibiscus opens…',
                      sealing: 'Folding it away…',
                    }[phase] ?? ''}
            </p>
          </form>
        </div>
      </div>
    </motion.div>
  )
}
