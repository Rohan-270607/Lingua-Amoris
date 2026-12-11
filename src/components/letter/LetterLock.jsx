import { useRef, useState } from 'react'
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion'

/**
 * The code that opens the letter. This is a latch, not a vault: it keeps the letter from being
 * opened by accident, but the page is still part of the site's code.
 */
const CODE = '0607'

/** A seal of dark red wax with a heart pressed into it. `broken` splits it down the middle. */
export function WaxSeal({ broken = false, className = '' }) {
  const half = (side) => ({
    clipPath: side === 'l' ? 'polygon(0 0, 54% 0, 46% 100%, 0 100%)' : 'polygon(54% 0, 100% 0, 100% 100%, 46% 100%)',
    transform: broken ? `translateX(${side === 'l' ? -7 : 7}px) rotate(${side === 'l' ? -9 : 9}deg)` : 'none',
    transition: 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
  })

  const disc = (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="wax" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#8e2a3c" />
          <stop offset="0.55" stopColor="#5e1a28" />
          <stop offset="1" stopColor="#3a0e18" />
        </radialGradient>
      </defs>
      {/* the uneven edge of poured wax */}
      <path
        d="M50 4c9 0 12 6 20 7s17 3 19 12 4 12 4 20-4 11-4 19-9 17-18 19-11 8-21 8-14-7-22-8-16-7-18-17-5-12-5-21 6-12 6-20 9-16 18-18 12-3 21-3z"
        fill="url(#wax)"
      />
      <circle cx="50" cy="50" r="31" fill="none" stroke="#2a0910" strokeOpacity="0.55" strokeWidth="2" />
      <circle cx="50" cy="50" r="31" fill="none" stroke="#b5495c" strokeOpacity="0.35" strokeWidth="1" transform="translate(0.8 0.9)" />
      <path
        d="M50 68C34 57 29 49 29 42c0-6 4-10 9-10 5 0 9 3 12 8 3-5 7-8 12-8 5 0 9 4 9 10 0 7-5 15-21 26z"
        fill="#3a0e18"
        fillOpacity="0.8"
      />
      <path
        d="M50 66C36 56 32 49 32 43c0-4 3-8 7-8 4 0 8 3 11 8"
        fill="none"
        stroke="#c0586b"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )

  return (
    <span className={'relative block ' + className} aria-hidden="true" style={{ filter: 'drop-shadow(0 5px 4px rgba(30, 5, 10, 0.5))' }}>
      <span className="absolute inset-0" style={half('l')}>{disc}</span>
      <span className="absolute inset-0" style={half('r')}>{disc}</span>
    </span>
  )
}

/**
 * The closed envelope. Four digits and it opens; anything else and the seal shivers.
 */
export default function LetterLock({ onUnlock }) {
  const reduce = useReducedMotion()
  const shake = useAnimationControls()
  const refs = useRef([])
  const [digits, setDigits] = useState(['', '', '', ''])
  const [wrong, setWrong] = useState(false)
  const [opening, setOpening] = useState(false)

  const settle = async (next) => {
    const entered = next.join('')
    if (entered.length < 4) return
    if (entered === CODE) {
      setOpening(true)
      window.setTimeout(onUnlock, reduce ? 150 : 900)
      return
    }
    setWrong(true)
    if (!reduce) await shake.start({ x: [0, -10, 9, -7, 5, -2, 0], transition: { duration: 0.5 } })
    setDigits(['', '', '', ''])
    refs.current[0]?.focus()
  }

  const put = (index, raw) => {
    const clean = raw.replace(/\D/g, '')
    if (!clean) return
    setWrong(false)
    const next = [...digits]
    // A paste (or autofill) can carry several digits at once: spread them across the boxes.
    clean
      .slice(0, 4 - index)
      .split('')
      .forEach((d, i) => {
        next[index + i] = d
      })
    setDigits(next)
    const after = Math.min(3, index + clean.length)
    refs.current[after]?.focus()
    settle(next)
  }

  const onKey = (index, event) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      setWrong(false)
      const next = [...digits]
      if (next[index]) next[index] = ''
      else if (index > 0) {
        next[index - 1] = ''
        refs.current[index - 1]?.focus()
      }
      setDigits(next)
    } else if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
    else if (event.key === 'ArrowRight' && index < 3) refs.current[index + 1]?.focus()
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, transition: { duration: 0.3 } }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto flex flex-col items-center text-center"
    >
      <motion.div animate={shake} className="relative w-[min(88vw,420px)]">
        {/* the envelope: a back, a flap folded down over it, and the seal where they meet */}
        <div
          className="relative aspect-[10/7] overflow-hidden rounded-[3px] border border-rule"
          style={{
            backgroundColor: '#e9dcb6',
            backgroundImage:
              'linear-gradient(135deg, transparent 49.6%, rgba(111,97,68,0.28) 50%, transparent 50.4%), linear-gradient(225deg, transparent 49.6%, rgba(111,97,68,0.28) 50%, transparent 50.4%), radial-gradient(120% 90% at 20% 10%, rgba(255,255,255,0.4), transparent 60%)',
            boxShadow: '0 28px 34px -22px rgba(40,20,15,0.65), inset 0 0 40px rgba(122,90,42,0.18)',
          }}
        >
          <div
            className="absolute inset-x-0 top-0 h-[58%] origin-top"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              background: 'linear-gradient(180deg, #e2d3a8, #d6c498)',
              filter: 'drop-shadow(0 4px 3px rgba(60,30,10,0.25))',
              transform: opening && !reduce ? 'rotateX(180deg)' : 'none',
              transition: 'transform 0.8s cubic-bezier(0.5, 0, 0.2, 1)',
              transformStyle: 'preserve-3d',
            }}
          />
          {/* a hand-lettered address */}
          <p className="font-script absolute inset-x-0 bottom-[17%] text-[clamp(1.6rem,6.4vw,2.2rem)] leading-none text-graphite/80">
            for you, and no one else
          </p>
          <span className="pointer-events-none absolute inset-[9px] border border-dashed border-burgundy/25" />
        </div>
        <WaxSeal broken={opening} className="absolute top-[58%] left-1/2 h-[22%] w-[16%] min-h-14 min-w-14 -translate-x-1/2 -translate-y-1/2" />
      </motion.div>

      <h1 className="font-title mt-9 text-[clamp(1.5rem,5vw,2rem)] leading-none tracking-[0.06em] text-graphite">
        A letter, sealed
      </h1>
      <p className="font-serif mt-2 max-w-[22rem] text-[1.05rem] text-umber italic">
        Four numbers break the seal.
      </p>

      <form onSubmit={(e) => e.preventDefault()} aria-label="Code for the letter" className="mt-6">
        <div className="flex justify-center gap-2.5" role="group" aria-label="Four-digit code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              value={d}
              onChange={(e) => put(i, e.target.value)}
              onKeyDown={(e) => onKey(i, e)}
              onFocus={(e) => e.target.select()}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={4}
              aria-label={'Digit ' + (i + 1)}
              disabled={opening}
              autoFocus={i === 0}
              className={
                'font-title h-14 w-12 rounded-[3px_7px_4px_6px] border bg-parch-3 text-center text-[1.7rem] leading-none text-graphite shadow-[inset_0_2px_4px_rgba(60,40,10,0.15)] transition-colors duration-300 focus:outline-none ' +
                (wrong ? 'border-burgundy bg-[#f0d9d4]' : 'border-rule focus:border-graphite')
              }
            />
          ))}
        </div>
        <p role="status" className="font-hand mt-4 h-7 text-[1.4rem] leading-none text-burgundy">
          {wrong ? 'That is not the key.' : opening ? 'The seal gives way…' : ''}
        </p>
      </form>
    </motion.div>
  )
}
