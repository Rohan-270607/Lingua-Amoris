import { motion, useReducedMotion } from 'framer-motion'
import Compass from '../Compass'

const GOLD = '#c9a24a'
const goldText = { color: GOLD, textShadow: '0 1px 0 rgba(20, 5, 10, 0.55)' }

/** The chip symbol printed on modern passports. */
function ChipMark({ className }) {
  return (
    <svg viewBox="0 0 40 26" fill="none" stroke={GOLD} strokeWidth="1.4" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="36" height="22" rx="3" />
      <circle cx="20" cy="13" r="5.5" />
      <path d="M2 13h12.5M25.5 13H38" />
    </svg>
  )
}

/**
 * The closed passport: dark burgundy cloth, the title and a compass stamped in gold foil. Opening
 * it turns the cover back on its spine, like a real one.
 */
export default function PassportCover({ onOpen, entries }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className="mx-auto flex flex-col items-center"
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, transition: { duration: 0.2, delay: 0.7 } }}
      style={{ perspective: 1600 }}
    >
      <motion.button
        type="button"
        onClick={onOpen}
        aria-label="Open the journal"
        initial={reduceMotion ? false : { opacity: 0, y: 24, rotateY: 8 }}
        animate={{ opacity: 1, y: 0, rotateY: 0 }}
        exit={reduceMotion ? undefined : { rotateY: -168, transition: { duration: 0.9, ease: [0.5, 0, 0.2, 1] } }}
        whileHover={reduceMotion ? undefined : { y: -4 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
          backgroundColor: '#4a1220',
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 3px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.12) 0 1px, transparent 1px 3px), linear-gradient(90deg, rgba(0,0,0,0.38) 0, rgba(0,0,0,0) 7%, rgba(255,255,255,0.05) 8%, rgba(0,0,0,0) 14%)',
          boxShadow: '0 30px 40px -24px rgba(30, 5, 10, 0.75), 0 2px 0 rgba(255,255,255,0.06) inset',
        }}
        className="relative block aspect-[5/7] w-[min(82vw,340px)] cursor-pointer rounded-[4px_10px_10px_4px] p-5 text-center"
      >
        <span className="pointer-events-none absolute inset-[14px] rounded-[2px_7px_7px_2px] border" style={{ borderColor: GOLD + 'aa' }} />
        <span className="pointer-events-none absolute inset-[19px] rounded-[1px_5px_5px_1px] border" style={{ borderColor: GOLD + '55' }} />

        <span className="relative flex h-full flex-col items-center justify-between py-9">
          <span className="font-sans text-[10px] tracking-[0.4em] uppercase" style={goldText}>
            Archive of verses
          </span>

          <span className="flex flex-col items-center">
            <Compass turning={false} className="h-24 w-24 text-[#c9a24a]" />
            <span className="font-title mt-4 text-[1.9rem] leading-none tracking-[0.08em]" style={goldText}>
              Lingua
              <br />
              Amoris
            </span>
            <span className="mt-4 h-px w-16" style={{ backgroundColor: GOLD + '88' }} />
            <span className="font-title mt-3 text-[1.05rem] tracking-[0.34em] uppercase" style={goldText}>
              Journal
            </span>
          </span>

          <span className="flex flex-col items-center gap-2">
            <ChipMark className="h-5 w-8" />
            <span className="font-sans text-[9px] tracking-[0.3em] uppercase" style={{ ...goldText, opacity: 0.85 }}>
              {entries == null ? 'a keepsake of verses' : entries + (entries === 1 ? ' entry' : ' entries') + ' kept'}
            </span>
          </span>
        </span>
      </motion.button>

      <motion.p
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        className="font-hand mt-6 text-[1.5rem] leading-none text-umber"
      >
        open the passport <span className="nudge inline-block">&rarr;</span>
      </motion.p>
    </motion.div>
  )
}
