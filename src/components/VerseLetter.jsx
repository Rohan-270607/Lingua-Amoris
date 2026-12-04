import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import Sketch from './Sketch'
import Postmark from './Postmark'
import Stamp from './Stamp'
import { isRTL } from '../lib/languages'
import { placeForId, toneForId } from '../lib/places'
import { TONES } from '../lib/tones'
import { EASE_OUT } from '../lib/motion'

// How long the fold-back runs before the letter lets go.
const CLOSE_MS = 650

function CloseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  )
}

/** A button in ink, for the controls that sit on the sheet itself. */
function InkButton({ children, solid, danger, onClick }) {
  const tone = danger ? 'border-rust text-rust hover:bg-rust hover:text-parch-2' : solid ? 'border-graphite bg-graphite text-parch-2 hover:bg-burgundy' : 'border-graphite text-graphite hover:bg-graphite hover:text-parch-2'
  return (
    <button
      type="button"
      onClick={onClick}
      className={'font-hand rounded-[3px_8px_4px_7px] border-[1.5px] px-5 py-2 text-[1.3rem] leading-none transition-colors duration-300 ' + tone}
    >
      {children}
    </button>
  )
}

/**
 * A verse opened as a letter. It unfolds from its top edge like a map: the pencil study of the
 * place it is drawn after arches over it, a fainter drawing lies behind the writing, and the verse
 * is written in word by word. Closing folds it back. Edit and withdraw live here, as before.
 */
export default function VerseLetter({ quote, index, onClose, onDelete, onUpdate }) {
  const place = placeForId(quote.id)
  const ink = TONES[toneForId(quote.id)]
  const rtl = isRTL(quote.language)
  const reduceMotion = useReducedMotion()
  const sheetRef = useRef(null)
  const [closing, setClosing] = useState(false)
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [draft, setDraft] = useState({ text: quote.text, author: quote.author ?? '', language: quote.language })

  const beginClose = () => {
    if (closing) return
    if (reduceMotion) onClose()
    else setClosing(true)
  }

  useEffect(() => {
    if (!closing) return undefined
    const t = setTimeout(onClose, CLOSE_MS)
    return () => clearTimeout(t)
  }, [closing, onClose])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (editing) setEditing(false)
        else if (confirmingDelete) setConfirmingDelete(false)
        else beginClose()
        return
      }
      if (e.key !== 'Tab') return

      // Keep Tab inside the letter while it is open.
      const focusable = sheetRef.current?.querySelectorAll(
        'button, a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable || focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  })

  // Focus goes into the letter on open and back to whatever opened it on close, so a keyboard
  // is never left behind the dialog.
  useEffect(() => {
    const opener = document.activeElement
    sheetRef.current?.focus({ preventScroll: true })
    return () => {
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [])

  // The verse is written in once, when the letter opens. Coming back from an edit does not replay it.
  useLayoutEffect(() => {
    if (reduceMotion) return undefined
    const ctx = gsap.context(() => {
      const words = sheetRef.current.querySelectorAll('[data-word]')
      const after = sheetRef.current.querySelectorAll('[data-after]')
      const wait = 0.95
      gsap.from(words, { yPercent: 115, duration: 0.75, stagger: 0.08, delay: wait, ease: 'power2.out' })
      gsap.from(after, {
        opacity: 0,
        y: 10,
        duration: 0.6,
        stagger: 0.1,
        delay: wait + Math.min(words.length * 0.08, 1.4),
        ease: 'power2.out',
      })
    }, sheetRef)
    return () => ctx.revert()
  }, [reduceMotion])

  const saveEdit = () => {
    const text = draft.text.trim()
    const language = draft.language.trim()
    if (!text || !language) return
    onUpdate?.(quote.id, { text, author: draft.author.trim(), language })
    setEditing(false)
  }

  const tokens = quote.text.split(/(\s+)/).filter((t) => t !== '')

  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain" style={{ perspective: 1500 }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={{ duration: 0.4 }}
        onClick={beginClose}
        className="fixed inset-0 bg-[rgba(32,27,18,0.74)] backdrop-blur-[3px]"
      />

      <div className="relative flex min-h-full items-center justify-center p-4 sm:p-8">
        <motion.div
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label={'Verse' + (quote.author ? ' by ' + quote.author : '')}
          tabIndex={-1}
          dir={rtl ? 'rtl' : 'ltr'}
          initial={reduceMotion ? false : { opacity: 0, rotateX: -82, y: 26 }}
          animate={closing ? { opacity: 0, rotateX: -82, y: 26 } : { opacity: 1, rotateX: 0, y: 0 }}
          transition={{ duration: closing ? 0.55 : 0.95, ease: closing ? [0.4, 0, 1, 1] : EASE_OUT }}
          style={{ transformOrigin: '50% 0%' }}
          className="plate relative w-full max-w-[640px] overflow-hidden text-center outline-none"
        >
          {/* A fainter drawing lies behind everything written here */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.13] blur-[0.6px]">
            <Sketch place={place} aspect={0.8} fill zoomBy={1.15} />
          </div>

          <button
            type="button"
            onClick={beginClose}
            aria-label="Close"
            className="absolute top-3 right-3 z-20 grid h-10 w-10 place-items-center rounded-full border-[1.5px] border-graphite bg-parch-2/90 text-graphite transition-colors duration-300 hover:bg-graphite hover:text-parch-2"
          >
            <CloseIcon className="h-4 w-4" />
          </button>

          {/* Posted: a stamp for the place, cancelled by a postmark lying across its corner */}
          <div data-after className="pointer-events-none absolute top-3 left-3 z-20 sm:top-5 sm:left-5">
            <Stamp place={place} w={70} h={90} tone={ink} label={quote.language} className="-rotate-3" />
            <Postmark
              place={place}
              date={quote.createdAt}
              className="absolute top-5 left-6 h-16 w-16 -rotate-12 text-graphite/65 sm:h-[72px] sm:w-[72px]"
            />
          </div>

          {/* The place, as an arch over the verse */}
          <div className="relative mx-6 mt-6 sm:mx-12">
            <Sketch place={place} aspect={1.7} shape="arch" delay={0.2} />
          </div>

          <div className="relative px-6 pt-6 pb-8 sm:px-14">
            <p data-after className="font-sans text-[11px] tracking-[0.26em] text-umber uppercase">
              {String(index + 1).padStart(2, '0')} &middot; {quote.language} &middot; {place.coord}
            </p>

            {editing ? (
              <textarea
                value={draft.text}
                onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                rows={4}
                aria-label="Verse"
                className="font-serif mt-5 w-full resize-none border-[1.5px] border-rule bg-parch-3/70 px-3 py-2 text-[1.7rem] leading-snug text-graphite italic outline-none focus:border-graphite"
              />
            ) : (
              <blockquote
                className={
                  'font-serif mt-5 text-[clamp(1.8rem,5vw,2.7rem)] leading-[1.25] text-graphite italic ' +
                  (rtl ? 'text-right' : '')
                }
              >
                {tokens.map((token, i) =>
                  /^\s+$/.test(token) ? (
                    token
                  ) : (
                    <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.12em]">
                      <span data-word className="inline-block">
                        {token}
                      </span>
                    </span>
                  ),
                )}
              </blockquote>
            )}

            <span data-after className="mx-auto mt-6 block h-px w-24 bg-graphite/60" />

            {editing ? (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <input
                  value={draft.author}
                  onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                  placeholder="Author — optional"
                  aria-label="Author"
                  className="font-hand min-w-0 flex-1 border-b-[1.5px] border-rule bg-transparent py-1 text-center text-[1.5rem] text-graphite outline-none focus:border-graphite"
                />
                <input
                  value={draft.language}
                  onChange={(e) => setDraft({ ...draft, language: e.target.value })}
                  aria-label="Language"
                  className="font-hand w-36 border-b-[1.5px] border-rule bg-transparent py-1 text-center text-[1.5rem] text-graphite outline-none focus:border-graphite"
                />
              </div>
            ) : (
              <>
                <p data-after className="font-hand mt-4 text-[1.9rem] leading-none text-graphite">
                  &mdash; {quote.author || 'Anonymous'}
                </p>
                <p data-after className="font-hand mt-2 text-[1.3rem] leading-tight text-umber">
                  drawn after {place.name}, {place.where.split(' · ')[1] ?? place.where}
                </p>
              </>
            )}

            <div data-after className="mt-7 flex flex-wrap items-center justify-center gap-2.5 border-t border-rule pt-5">
              {editing ? (
                <>
                  <InkButton onClick={() => setEditing(false)}>Cancel</InkButton>
                  <InkButton solid onClick={saveEdit}>
                    Save
                  </InkButton>
                </>
              ) : confirmingDelete ? (
                <>
                  <span className="font-hand w-full text-[1.4rem] text-umber">Withdraw this verse for good?</span>
                  <InkButton onClick={() => setConfirmingDelete(false)}>Keep it</InkButton>
                  <InkButton
                    danger
                    onClick={() => {
                      onDelete?.(quote.id)
                      onClose()
                    }}
                  >
                    Delete
                  </InkButton>
                </>
              ) : (
                <>
                  <InkButton
                    onClick={() => {
                      setDraft({ text: quote.text, author: quote.author ?? '', language: quote.language })
                      setEditing(true)
                    }}
                  >
                    Edit
                  </InkButton>
                  <InkButton onClick={() => setConfirmingDelete(true)}>Delete</InkButton>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>,
    document.body,
  )
}
