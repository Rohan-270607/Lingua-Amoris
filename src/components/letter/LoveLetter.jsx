import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import Sketch from '../Sketch'
import Stamp from '../Stamp'
import Postmark from '../Postmark'
import Hibiscus from './Hibiscus'
import { PAPER, PAPER_BACK, SHEET_SHADOW, deckleEdge } from './parts'
import { placeByKey } from '../../lib/places'
import { STARTER_LETTER } from '../../lib/letter'

const todayLong = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** A flower pressed flat: its pencil drawing, laid on the paper like a specimen between pages. */
function Pressed({ keyName, className, aspect = 1, zoomBy = 1, delay = 0, fade = 1 }) {
  // Only the flower itself: no faint second drawing behind it, which would grey the clean paper.
  const place = useMemo(() => {
    const found = placeByKey(keyName)
    return found ? { ...found, ghost: null } : null
  }, [keyName])
  if (!place) return null
  return (
    <div data-deco aria-hidden="true" className={'pointer-events-none absolute mix-blend-multiply ' + className}>
      <div style={{ opacity: fade }}>
        <Sketch place={place} aspect={aspect} zoomBy={zoomBy} feather="vignette" delay={delay} />
      </div>
    </div>
  )
}

/** What shows of the clip while the page is folded: everything above `--fold`% from the bottom. */
const CLIP = 'inset(-10% -14% calc(var(--fold) * 1%) -14%)'
const OPEN = -10

/**
 * However long the letter runs, it is folded into panels about this tall to fit the envelope —
 * three for a short letter, more for a long one — and it opens out panel by panel.
 */
const PANEL = 640
const panelsFor = (height) => Math.max(3, Math.round(height / PANEL))
/** The --fold value that shows the first `k` of `n` panels. */
const showing = (k, n) => (k >= n ? OPEN : (1 - k / n) * 100)

/** The creases between the panels. */
function Folds({ panels }) {
  const crease = {
    background:
      'linear-gradient(180deg, transparent, rgba(110, 80, 35, 0.07) 45%, rgba(110, 80, 35, 0.12) 50%, rgba(255, 255, 250, 0.55) 52%, transparent)',
  }
  return Array.from({ length: panels - 1 }, (_, i) => (
    <span
      key={i}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 h-[6px] -translate-y-1/2"
      style={{ ...crease, top: `${((i + 1) / panels) * 100}%` }}
    />
  ))
}


const field =
  'w-full border-0 border-b border-dashed border-graphite/35 bg-transparent px-0.5 py-1 text-graphite placeholder:text-umber/50 focus:border-burgundy focus:outline-none'

/** The letter as it is read. */
function Reading({ letter, reduce }) {
  const ink = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.25 },
        transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
      }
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
          <motion.p
            key={i}
            {...ink}
            className={
              'whitespace-pre-line ' +
              (i === 0
                ? 'indent-0 first-letter:font-script first-letter:float-left first-letter:mt-1 first-letter:mr-2 first-letter:text-[4.2rem] first-letter:leading-[0.78] first-letter:text-burgundy'
                : 'mt-5 indent-10')
            }
          >
            {p}
          </motion.p>
        ))}
      </div>

      <motion.div {...ink} className="mt-10 text-right">
        {letter.closing && (
          <p className="font-pen text-[1.8rem] leading-none text-graphite/90 sm:text-[2.1rem]">{letter.closing}</p>
        )}
        {letter.from && (
          <p className="font-script mt-3 text-[2.4rem] leading-none text-burgundy sm:text-[3rem]">{letter.from}</p>
        )}
      </motion.div>
    </>
  )
}

/** The letter as it is written: the same page, with every line open to the pen. */
function Writing({ draft, onChange }) {
  const set = (name) => (e) => onChange({ ...draft, [name]: e.target.value })
  // The page has no last line: the box grows with the writing, however long it runs.
  const body = useRef(null)
  useLayoutEffect(() => {
    const el = body.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 4 + 'px'
  }, [draft.body])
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
          ref={body}
          value={draft.body}
          onChange={set('body')}
          rows={10}
          placeholder="Write what you would like to say…"
          className={field + ' mt-1 min-h-[16rem] resize-none overflow-hidden text-[1.7rem] leading-[1.45] sm:text-[2rem]'}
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
 * The letter: one long sheet of cream laid paper, as long as the words need, folded into panels to
 * fit its envelope, with flowers pressed flat around it, a stamp and postmark, and the hibiscus
 * printed beneath the signature. Everything below the page — Edit, Save, Cancel — is at the very
 * bottom.
 */
export default function LoveLetter({ letter, onSave, onLock }) {
  const reduce = useReducedMotion()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(letter)
  const [kept, setKept] = useState(false)
  const [saving, setSaving] = useState(false)
  // Saving failed (offline, say): the words stay in the editor, untouched, to try again.
  const [unsaved, setUnsaved] = useState(false)
  const [folding, setFolding] = useState(false)
  const stampPlace = placeByKey('dove')
  const rootRef = useRef(null)
  const articleRef = useRef(null)
  const ctx = useRef(null)
  const [panels, setPanels] = useState(3)
  const edge = useMemo(() => deckleEdge(), [])

  // Keep the creases spaced to the sheet as it grows or shrinks.
  useEffect(() => {
    const art = articleRef.current
    if (!art || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(() => setPanels(panelsFor(art.offsetHeight)))
    observer.observe(art)
    return () => observer.disconnect()
  }, [])

  // Arriving: the folded letter shows its outside, then opens out a panel at a time — the
  // longer the letter, the more panels, but never much longer to open — and the flowers, stamp
  // and seal settle onto it last.
  useLayoutEffect(() => {
    const art = articleRef.current
    const n = panelsFor(art.offsetHeight)
    setPanels(n)
    ctx.current = gsap.context(() => {
      if (reduce) return
      const step = Math.min(0.6, Math.max(0.22, 2.6 / (n - 1)))
      art.style.clipPath = CLIP
      art.style.setProperty('--fold', String(showing(1, n)))
      gsap.set(art, { autoAlpha: 0, y: 26 })
      gsap.set('[data-cover]', { height: `${100 / n}%`, autoAlpha: 1, rotationX: 0, transformPerspective: 1100, transformOrigin: '50% 100%' })
      gsap.set('[data-curl]', { autoAlpha: 1 })
      gsap.set('[data-deco], [data-seal], [data-controls]', { autoAlpha: 0 })
      const tl = gsap
        .timeline({ onComplete: () => (art.style.clipPath = '') })
        .to(art, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' })
        .to('[data-cover]', { rotationX: 88, duration: 0.6, ease: 'power2.in' }, '+=0.2')
        .set('[data-cover]', { autoAlpha: 0 })
      for (let k = 2; k <= n; k += 1) {
        tl.to(art, { '--fold': showing(k, n), duration: step, ease: 'power2.inOut' }, k === 2 ? '>' : '>-0.04')
      }
      tl.to('[data-curl]', { autoAlpha: 0, duration: 0.3 }, '-=0.2')
        .to('[data-deco]', { autoAlpha: 1, duration: 0.7, stagger: 0.12 }, '-=0.25')
        .fromTo('[data-seal]', { scale: 1.5 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2)' }, '<0.2')
        .to('[data-controls]', { autoAlpha: 1, duration: 0.5 }, '<0.2')
    }, rootRef)
    return () => {
      ctx.current?.revert()
      art.style.clipPath = ''
    }
  }, [reduce])

  // Leaving: fold it back up panel by panel, then hand it to the envelope.
  const sealAway = () => {
    const art = articleRef.current
    if (reduce || !art || !ctx.current) {
      onLock()
      return
    }
    setFolding(true)
    let done = false
    const finish = () => {
      if (done) return
      done = true
      onLock()
    }
    window.setTimeout(finish, 7000)
    window.scrollTo({ top: 0, behavior: 'smooth' })

    ctx.current.add(() => {
      const n = panelsFor(art.offsetHeight)
      const step = Math.min(0.55, Math.max(0.2, 2.2 / (n - 1)))
      art.style.setProperty('--fold', String(OPEN))
      art.style.clipPath = CLIP
      const tl = gsap
        .timeline({ onComplete: finish })
        .to('[data-controls]', { autoAlpha: 0, duration: 0.3 }, 0)
        .to('[data-deco], [data-seal]', { autoAlpha: 0, duration: 0.4, stagger: 0.05 }, 0)
        .to('[data-curl]', { autoAlpha: 1, duration: 0.3 }, 0.45)
      for (let k = n - 1; k >= 1; k -= 1) {
        tl.to(art, { '--fold': showing(k, n), duration: step, ease: 'power2.inOut' }, '>-0.04')
      }
      tl.set('[data-curl]', { autoAlpha: 0 })
        .set('[data-cover]', { height: `${100 / n}%`, autoAlpha: 1, rotationX: 88, transformPerspective: 1100, transformOrigin: '50% 100%' })
        .to('[data-cover]', { rotationX: 0, duration: 0.5, ease: 'power2.out' })
        .to(art, { y: -24, scale: 0.96, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, '+=0.15')
    })
  }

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
  const save = async () => {
    setSaving(true)
    setUnsaved(false)
    const ok = await onSave(draft)
    setSaving(false)
    if (!ok) {
      setUnsaved(true)
      return
    }
    setEditing(false)
    setKept(true)
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  const btn =
    'font-hand rounded-[3px_8px_4px_7px] px-6 py-2.5 text-[1.4rem] leading-none transition-colors duration-300'

  return (
    <div ref={rootRef} className="overflow-x-clip px-1 pb-6">
      <article
        ref={articleRef}
        aria-label="A letter"
        className="relative mx-auto max-w-[740px] px-7 pt-28 pb-32 sm:px-16 sm:pt-32 sm:pb-40"
      >
        {/* the sheet itself: laid paper with a deckled edge, and its shadow following that edge */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ filter: SHEET_SHADOW }}>
          <div className="absolute inset-0" style={{ ...PAPER, clipPath: edge }} />
        </div>
        {/* the paper-maker's watermark: a hibiscus, only just there */}
        <div aria-hidden="true" className="pointer-events-none absolute top-[min(26rem,30%)] left-1/2 w-[62%] max-w-[420px] -translate-x-1/2 opacity-[0.07] mix-blend-multiply">
          <Hibiscus wash={false} className="block h-auto w-full" />
        </div>
        <Folds panels={panels} />

        {/* ---- flowers pressed flat, pencilled ---- */}
        <Pressed keyName="roses" aspect={1} delay={0.3} className="-top-3 -left-4 w-[150px] -rotate-[14deg] sm:-top-5 sm:-left-8 sm:w-[230px]" />
        <Pressed keyName="scripture" aspect={0.8} delay={0.7} fade={0.6} className="top-[min(34rem,40%)] -right-6 hidden w-[130px] rotate-[18deg] sm:block sm:-right-[4.5rem] sm:w-[150px]" />
        <Pressed keyName="blossom" aspect={1} delay={1} className="-bottom-6 -right-5 w-[130px] rotate-[9deg] sm:-bottom-12 sm:-right-10 sm:w-[200px]" />
        <Pressed keyName="ringsbook" aspect={1.2} delay={1.3} fade={0.8} className="bottom-8 -left-5 w-[120px] -rotate-[7deg] sm:bottom-10 sm:-left-8 sm:w-[190px]" />

        {/* ---- the stamp, cancelled by a postmark ---- */}
        {stampPlace && (
          <div data-deco aria-hidden="true" className="pointer-events-none absolute top-5 right-5 sm:top-8 sm:right-9">
            <Stamp place={stampPlace} w={60} h={80} tone="#5e1a28" label="amour" className="rotate-3" />
            <Postmark
              place={stampPlace}
              date={new Date()}
              className="absolute top-3 -left-9 h-14 w-14 -rotate-12 text-graphite/55 sm:-left-11 sm:h-[68px] sm:w-[68px]"
            />
          </div>
        )}

        <div className="relative">
          {editing ? <Writing draft={draft} onChange={setDraft} /> : <Reading letter={letter} reduce={reduce} />}
        </div>

        {/* While folded: the outside of the letter over the first panel, and a soft shadow at the
            edge still opening, as if the paper were curling over there. */}
        <div
          data-cover
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-30"
          style={{ ...PAPER_BACK, height: `${100 / panels}%`, visibility: 'hidden' }}
        >
          <span className="font-script absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[clamp(2.2rem,7vw,3.2rem)] leading-none text-burgundy/80">
            for you
          </span>
        </div>
        <div
          data-curl
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-20 h-16"
          style={{
            bottom: 'calc(var(--fold, -10) * 1%)',
            background: 'linear-gradient(180deg, rgba(90,62,25,0), rgba(90,62,25,0.12))',
            visibility: 'hidden',
          }}
        />

        {/* the hibiscus from the envelope, printed small under the signature like a seal */}
        <div data-seal className="pointer-events-none absolute bottom-6 left-1/2 w-[70px] -translate-x-1/2 -rotate-6 mix-blend-multiply sm:bottom-9 sm:w-[84px]">
          <Hibiscus wash={false} className="block h-auto w-full opacity-80" />
        </div>
      </article>

      {/* ---- the very bottom: edit the letter, or put it away ---- */}
      <div data-controls className="mx-auto mt-16 flex max-w-[740px] flex-col items-center gap-4">
        {editing ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className={btn + ' bg-graphite text-parch-2 hover:bg-burgundy disabled:opacity-60'}
            >
              {saving ? 'Keeping it…' : 'Save letter'}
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

        <p role="status" className="font-hand min-h-6 max-w-[26rem] text-center text-[1.35rem] leading-tight text-burgundy">
          {unsaved
            ? 'It couldn’t be kept just now. Your words are still here; try again.'
            : kept
              ? 'Kept, just as written — on every device.'
              : ''}
        </p>

        <button
          type="button"
          onClick={sealAway}
          disabled={folding}
          className="font-hand text-[1.25rem] leading-none text-umber underline decoration-rule decoration-2 underline-offset-[6px] hover:text-graphite"
        >
          Fold it away
        </button>
      </div>
    </div>
  )
}
