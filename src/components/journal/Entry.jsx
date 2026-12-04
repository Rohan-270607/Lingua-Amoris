import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Stamp from '../Stamp'
import { MOODS, timeOfDay, weekday } from '../../lib/journal'
import { isRTL } from '../../lib/languages'
import { toneForId } from '../../lib/places'
import { TONES } from '../../lib/tones'

/** Each stamp draws itself only once it has scrolled near, so a long journal stays light. */
function useNear() {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return undefined
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '300px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, near]
}

/** A rubber stamp pressed beside an entry: "new tongue", "new place". */
function Pressed({ children, ink, tilt = -3 }) {
  return (
    <span
      className="font-title inline-block border-[1.5px] px-2 py-[3px] text-[10px] leading-none tracking-[0.16em] uppercase"
      style={{ color: ink, borderColor: ink, transform: `rotate(${tilt}deg)`, opacity: 0.85 }}
    >
      {children}
    </span>
  )
}

/**
 * One entry in the journal: when it was kept, a stamp of the place it is drawn after, the verse,
 * and a note in the margin, written by hand and kept in this browser.
 */
export default function Entry({ entry, note, onSaveNote }) {
  const { quote, place, newTongue, newPlace } = entry
  const ink = TONES[toneForId(quote.id)]
  const d = new Date(quote.createdAt ?? 0)
  const rtl = isRTL(quote.language)
  const [ref, near] = useNear()

  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ text: '', mood: '' })

  const startEditing = () => {
    setDraft({ text: note?.text ?? '', mood: note?.mood ?? '' })
    setEditing(true)
  }
  const save = () => {
    onSaveNote(quote.id, draft)
    setEditing(false)
  }

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative pb-10 pl-7 sm:pl-9"
    >
      {/* the pin on the timeline */}
      <span
        aria-hidden="true"
        className="absolute top-1.5 -left-[8px] h-3.5 w-3.5 rounded-full"
        style={{ backgroundColor: ink, boxShadow: '0 0 0 3px var(--color-parch-2), 0 0 0 4px ' + ink }}
      />

      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="font-hand text-[1.55rem] leading-none text-graphite">
          {weekday(d)} {d.getDate()}
        </p>
        <p className="font-sans text-[10px] tracking-[0.22em] text-umber uppercase">
          {timeOfDay(d)} &middot; in {quote.language}
        </p>
      </header>

      {(newTongue || newPlace) && (
        <p className="mt-2 flex flex-wrap gap-2">
          {newTongue && <Pressed ink={ink}>New tongue</Pressed>}
          {newPlace && (
            <Pressed ink={ink} tilt={2}>
              New place
            </Pressed>
          )}
        </p>
      )}

      <div className="mt-3 flow-root">
        <div className="float-right mb-2 ml-4 w-[70px]" style={{ height: 90 }}>
          {near && <Stamp place={place} w={70} h={90} tone={ink} label={quote.language.slice(0, 9)} className="rotate-3" />}
        </div>

        <blockquote
          dir={rtl ? 'rtl' : 'ltr'}
          className={'font-serif text-[1.5rem] leading-[1.3] whitespace-pre-line text-graphite italic ' + (rtl ? 'text-right' : '')}
        >
          {quote.text}
        </blockquote>
        <p className="font-hand mt-2 text-[1.45rem] leading-none text-graphite">&mdash; {quote.author || 'Anonymous'}</p>
        <p className="font-sans mt-1.5 text-[10px] tracking-[0.18em] text-umber uppercase">
          drawn after {place.name} &middot; {place.coord}
        </p>
      </div>

      {/* the margin */}
      <div className="mt-4">
        <AnimatePresence mode="wait" initial={false}>
          {editing ? (
            <motion.div
              key="edit"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="border-l-2 pl-3"
              style={{ borderColor: ink }}
            >
              <label className="sr-only" htmlFor={'note-' + quote.id}>
                Your note on this verse
              </label>
              <textarea
                id={'note-' + quote.id}
                value={draft.text}
                onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                rows={3}
                maxLength={600}
                placeholder="Where were you? What did it remind you of?"
                className="font-hand w-full resize-none border-b border-dashed border-rule bg-parch-3/60 px-2 py-1.5 text-[1.45rem] leading-snug text-graphite outline-none focus:border-graphite"
              />
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Mood">
                {MOODS.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    aria-pressed={draft.mood === mood}
                    onClick={() => setDraft({ ...draft, mood: draft.mood === mood ? '' : mood })}
                    className={
                      'font-hand rounded-[3px_7px_4px_6px] border-[1.5px] px-2.5 py-0.5 text-[1.15rem] leading-none transition-colors duration-300 ' +
                      (draft.mood === mood ? 'border-graphite bg-graphite text-parch-2' : 'border-rule text-umber hover:border-graphite hover:text-graphite')
                    }
                  >
                    {mood}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={save}
                  className="font-hand rounded-[3px_8px_4px_7px] bg-graphite px-4 py-1.5 text-[1.2rem] leading-none text-parch-2 transition-colors duration-300 hover:bg-burgundy"
                >
                  Keep the note
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="font-hand rounded-[3px_8px_4px_7px] border-[1.5px] border-rule px-4 py-1.5 text-[1.2rem] leading-none text-umber transition-colors duration-300 hover:border-graphite hover:text-graphite"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          ) : note ? (
            <motion.div
              key="note"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="border-l-2 pl-3"
              style={{ borderColor: ink }}
            >
              {note.text && (
                <p className="font-hand text-[1.55rem] leading-snug whitespace-pre-line" style={{ color: ink }}>
                  {note.text}
                </p>
              )}
              <p className="mt-1 flex items-center gap-3">
                {note.mood && <Pressed ink={ink}>{note.mood}</Pressed>}
                <button
                  type="button"
                  onClick={startEditing}
                  className="font-hand text-[1.15rem] leading-none text-umber underline decoration-rule decoration-2 underline-offset-4 transition-colors duration-300 hover:text-graphite"
                >
                  edit note
                </button>
              </p>
            </motion.div>
          ) : (
            <motion.button
              key="add"
              type="button"
              onClick={startEditing}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="font-hand text-[1.25rem] leading-none text-umber transition-colors duration-300 hover:text-graphite"
            >
              + add a note in the margin
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  )
}
