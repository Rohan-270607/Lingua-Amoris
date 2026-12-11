import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Sketch from '../Sketch'
import Stamp from '../Stamp'
import Postmark from '../Postmark'
import { WaxSeal } from './LetterLock'
import { placeByKey } from '../../lib/places'
import { STARTER_LETTER } from '../../hooks/useLetter'

const todayLong = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** A flower pressed flat: its pencil drawing, laid on the paper like a specimen between pages. */
function Pressed({ keyName, className, aspect = 1, zoomBy = 1, delay = 0 }) {
  const place = placeByKey(keyName)
  if (!place) return null
  return (
    <div aria-hidden="true" className={'pointer-events-none absolute mix-blend-multiply ' + className}>
      <Sketch place={place} aspect={aspect} zoomBy={zoomBy} feather="vignette" delay={delay} />
    </div>
  )
}

/** Two faint folds: the letter was creased in thirds to fit its envelope. */
function Folds() {
  const crease = {
    background:
      'linear-gradient(180deg, transparent, rgba(110, 76, 30, 0.14) 46%, rgba(255, 255, 255, 0.4) 54%, transparent)',
  }
  return (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/3 h-[14px]" style={crease} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2/3 h-[14px]" style={crease} />
    </>
  )
}

const PAPER = {
  backgroundColor: '#f1e6c6',
  backgroundImage: [
    'radial-gradient(circle at 14% 22%, rgba(150, 105, 45, 0.16) 0 7px, transparent 22px)',
    'radial-gradient(circle at 83% 41%, rgba(150, 105, 45, 0.13) 0 5px, transparent 18px)',
    'radial-gradient(circle at 27% 78%, rgba(150, 105, 45, 0.12) 0 6px, transparent 20px)',
    'radial-gradient(circle at 91% 88%, rgba(150, 105, 45, 0.15) 0 8px, transparent 26px)',
    'radial-gradient(130% 80% at 50% -10%, rgba(255, 252, 238, 0.7), transparent 60%)',
    'repeating-linear-gradient(0deg, rgba(111, 97, 68, 0.035) 0 1px, transparent 1px 3px)',
  ].join(', '),
  boxShadow:
    '0 34px 40px -26px rgba(40, 20, 15, 0.7), 0 2px 0 rgba(255,255,255,0.5) inset, inset 0 0 70px rgba(122, 90, 42, 0.3), inset 0 0 6px rgba(122, 90, 42, 0.35)',
}

const field =
  'w-full border-0 border-b border-dashed border-graphite/35 bg-transparent px-0.5 py-1 text-graphite placeholder:text-umber/50 focus:border-burgundy focus:outline-none'

/** The letter as it is read. */
function Reading({ letter }) {
  const paragraphs = useMemo(
    () => letter.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
    [letter.body],
  )
  const dated = letter.date || todayLong()

  return (
    <>
      <p className="font-pen text-right text-[1.7rem] leading-none text-graphite/80 sm:text-[2rem]">{dated}</p>

      {letter.to && (
        <h1 className="font-script mt-9 text-[2.3rem] leading-[1.1] text-burgundy sm:mt-12 sm:text-[3rem]">{letter.to}</h1>
      )}

      <div className="font-pen mt-5 text-[1.7rem] leading-[1.45] text-graphite/90 sm:text-[2.05rem] sm:leading-[1.5]">
        {paragraphs.length === 0 && <p className="text-umber/70">This page is still blank.</p>}
        {paragraphs.map((p, i) => (
          <p
            key={i}
            className={
              'whitespace-pre-line ' +
              (i === 0
                ? 'indent-0 first-letter:font-script first-letter:float-left first-letter:mt-1 first-letter:mr-2 first-letter:text-[4.2rem] first-letter:leading-[0.78] first-letter:text-burgundy'
                : 'mt-5 indent-10')
            }
          >
            {p}
          </p>
        ))}
      </div>

      <div className="mt-10 text-right">
        {letter.closing && (
          <p className="font-pen text-[1.8rem] leading-none text-graphite/90 sm:text-[2.1rem]">{letter.closing}</p>
        )}
        {letter.from && (
          <p className="font-script mt-3 text-[2.4rem] leading-none text-burgundy sm:text-[3rem]">{letter.from}</p>
        )}
      </div>
    </>
  )
}

/** The letter as it is written: the same page, with every line open to the pen. */
function Writing({ draft, onChange }) {
  const set = (name) => (e) => onChange({ ...draft, [name]: e.target.value })
  return (
    <div className="font-pen text-graphite">
      <label className="block">
        <span className="font-sans text-[10px] tracking-[0.26em] text-umber uppercase">Date</span>
        <input
          value={draft.date}
          onChange={set('date')}
          placeholder={todayLong()}
          style={{ fontSize: 'clamp(1.7rem, 4vw, 2rem)' }}
          className={field + ' text-right'}
        />
      </label>
      <label className="mt-6 block">
        <span className="font-sans text-[10px] tracking-[0.26em] text-umber uppercase">Greeting</span>
        <input value={draft.to} onChange={set('to')} placeholder="My dearest," style={{ fontSize: 'clamp(2.1rem, 5vw, 2.6rem)' }} className={field + ' font-script text-burgundy'} />
      </label>
      <label className="mt-6 block">
        <span className="font-sans text-[10px] tracking-[0.26em] text-umber uppercase">The letter &middot; a blank line starts a new paragraph</span>
        <textarea
          value={draft.body}
          onChange={set('body')}
          rows={10}
          placeholder="Write what you would like to say…"
          className={field + ' field-sizing-content mt-1 min-h-[16rem] resize-none text-[1.7rem] leading-[1.45] sm:text-[2rem]'}
        />
      </label>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="font-sans text-[10px] tracking-[0.26em] text-umber uppercase">Closing</span>
          <input value={draft.closing} onChange={set('closing')} placeholder="Yours, always," style={{ fontSize: '1.8rem' }} className={field} />
        </label>
        <label className="block">
          <span className="font-sans text-[10px] tracking-[0.26em] text-umber uppercase">Signed</span>
          <input value={draft.from} onChange={set('from')} placeholder="Your name" style={{ fontSize: '2.2rem' }} className={field + ' font-script text-burgundy'} />
        </label>
      </div>
    </div>
  )
}

/**
 * The letter: one aged page, creased in thirds, with flowers pressed flat around its corners, a
 * stamp and postmark, and a seal of wax beneath the signature. Everything below the page — Edit,
 * Save, Cancel — lives at the very bottom.
 */
export default function LoveLetter({ letter, onSave, onLock }) {
  const reduce = useReducedMotion()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(letter)
  const [kept, setKept] = useState(false)
  const stampPlace = placeByKey('dove')

  useEffect(() => {
    if (!editing) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setEditing(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing])

  useEffect(() => {
    if (!kept) return undefined
    const t = window.setTimeout(() => setKept(false), 2600)
    return () => window.clearTimeout(t)
  }, [kept])

  const startEditing = () => {
    setDraft(letter)
    setKept(false)
    setEditing(true)
  }
  const save = () => {
    onSave(draft)
    setEditing(false)
    setKept(true)
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  const btn =
    'font-hand rounded-[3px_8px_4px_7px] px-6 py-2.5 text-[1.4rem] leading-none transition-colors duration-300'

  return (
    <div className="overflow-x-clip px-1 pb-6">
      <motion.article
        aria-label="A letter"
        initial={reduce ? false : { opacity: 0, y: 40, rotateX: -14 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        style={{ ...PAPER, transformOrigin: 'top center', perspective: 1400 }}
        className="relative mx-auto max-w-[740px] rounded-[2px_3px_2px_4px] px-7 pt-28 pb-32 sm:px-16 sm:pt-32 sm:pb-40"
      >
        <Folds />
        {/* a thin ruled frame, as on good stationery */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-[12px] border border-burgundy/20 sm:inset-[18px]" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-[16px] border border-burgundy/10 sm:inset-[23px]" />

        {/* ---- flowers pressed flat, pencilled ---- */}
        <Pressed keyName="roses" aspect={1} delay={0.3} className="-top-3 -left-4 w-[150px] -rotate-[14deg] sm:-top-5 sm:-left-8 sm:w-[230px]" />
        <Pressed keyName="scripture" aspect={0.8} delay={0.7} className="top-[34%] -right-6 hidden w-[130px] rotate-[18deg] opacity-60 sm:block sm:-right-[4.5rem] sm:w-[150px]" />
        <Pressed keyName="blossom" aspect={1} delay={1} className="-bottom-6 -right-5 w-[130px] rotate-[9deg] sm:-bottom-12 sm:-right-10 sm:w-[200px]" />
        <Pressed keyName="ringsbook" aspect={1.2} delay={1.3} className="bottom-8 -left-5 w-[120px] -rotate-[7deg] opacity-80 sm:bottom-10 sm:-left-8 sm:w-[190px]" />

        {/* ---- the stamp, cancelled by a postmark ---- */}
        {stampPlace && (
          <div aria-hidden="true" className="pointer-events-none absolute top-5 right-5 sm:top-8 sm:right-9">
            <Stamp place={stampPlace} w={60} h={80} tone="#5e1a28" label="amour" className="rotate-3" />
            <Postmark
              place={stampPlace}
              date={new Date()}
              className="absolute top-3 -left-9 h-14 w-14 -rotate-12 text-graphite/55 sm:-left-11 sm:h-[68px] sm:w-[68px]"
            />
          </div>
        )}

        <div className="relative">
          {editing ? <Writing draft={draft} onChange={setDraft} /> : <Reading letter={letter} />}
        </div>

        <WaxSeal className="absolute -bottom-7 left-1/2 h-[68px] w-[68px] -translate-x-1/2 -rotate-6 sm:h-[82px] sm:w-[82px]" />
      </motion.article>

      {/* ---- the very bottom: edit the letter, or put it away ---- */}
      <div className="mx-auto mt-16 flex max-w-[740px] flex-col items-center gap-4">
        {editing ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={save} className={btn + ' bg-graphite text-parch-2 hover:bg-burgundy'}>
              Save letter
            </button>
            <button type="button" onClick={() => setEditing(false)} className={btn + ' border border-rule text-umber hover:text-graphite'}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setDraft({ ...STARTER_LETTER })}
              className="font-hand px-2 text-[1.25rem] leading-none text-umber underline decoration-rule decoration-2 underline-offset-[6px] hover:text-graphite"
            >
              Begin again from the first draft
            </button>
          </div>
        ) : (
          <button type="button" onClick={startEditing} className={btn + ' bg-graphite text-parch-2 hover:bg-burgundy'}>
            Edit letter
          </button>
        )}

        <p role="status" className="font-hand h-6 text-[1.35rem] leading-none text-burgundy">
          {kept ? 'Kept, just as written.' : ''}
        </p>

        <button
          type="button"
          onClick={onLock}
          className="font-hand text-[1.25rem] leading-none text-umber underline decoration-rule decoration-2 underline-offset-[6px] hover:text-graphite"
        >
          Seal it again
        </button>
      </div>
    </div>
  )
}
