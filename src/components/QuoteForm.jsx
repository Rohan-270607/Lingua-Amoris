import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { LANGUAGES, isRTL } from '../lib/languages'
import Stamp from './Stamp'
import { PLACES } from '../lib/places'
import { TONES, TONE_NAMES } from '../lib/tones'

const EASE_OUT = [0.16, 1, 0.3, 1]
const OTHER = '__other__'

/** An underline that draws itself under a field while it has focus. */
function Underline() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 block h-[1.5px] origin-left scale-x-0 bg-graphite transition-transform duration-700 ease-[var(--ease-expo)] group-focus-within/field:scale-x-100"
    />
  )
}

const fieldBase =
  'font-hand w-full border-b-[1.5px] border-rule bg-transparent py-2 text-[1.6rem] leading-tight text-graphite outline-none transition-colors duration-300 placeholder:text-umber/60 hover:border-umber'

export default function QuoteForm({ onAdd }) {
  const [text, setText] = useState('')
  const [stampTone, setStampTone] = useState(() => TONES[TONE_NAMES[Math.floor(Math.random() * TONE_NAMES.length)]])
  const [stampPlace, setStampPlace] = useState(() => PLACES[Math.floor(Math.random() * PLACES.length)])
  const [author, setAuthor] = useState('')
  const [language, setLanguage] = useState('English')
  const [customLanguage, setCustomLanguage] = useState('')
  const [justSaved, setJustSaved] = useState(false)

  const textareaRef = useRef(null)
  const customRef = useRef(null)
  // Imperative, so a second failed submit shakes again instead of being skipped as
  // "already at this value".
  const shake = useAnimationControls()

  // Grow the textarea with its content instead of showing a scrollbar.
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.max(el.scrollHeight, 96) + 'px'
  }, [text])

  useEffect(() => {
    if (language === OTHER) customRef.current?.focus()
  }, [language])

  useEffect(() => {
    if (!justSaved) return undefined
    const t = setTimeout(() => setJustSaved(false), 1900)
    return () => clearTimeout(t)
  }, [justSaved])

  const resolvedLanguage = language === OTHER ? customLanguage.trim() : language

  const handleSubmit = (event) => {
    event.preventDefault()
    const quote = text.trim()

    if (!quote || !resolvedLanguage) {
      shake.start({ x: [0, -9, 8, -6, 4, 0], transition: { duration: 0.42, ease: 'easeInOut' } })
      if (!quote) textareaRef.current?.focus()
      else customRef.current?.focus()
      return
    }

    onAdd({ text: quote, author: author.trim(), language: resolvedLanguage })

    setText('')
    setAuthor('')
    setCustomLanguage('')
    setJustSaved(true)
    setStampPlace(PLACES[Math.floor(Math.random() * PLACES.length)])
    setStampTone(TONES[TONE_NAMES[Math.floor(Math.random() * TONE_NAMES.length)]])
    textareaRef.current?.focus()
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.2, ease: EASE_OUT }}
      className="mx-auto w-full max-w-2xl"
    >
      <motion.form onSubmit={handleSubmit} animate={shake} className="plate relative p-5 sm:p-8">
        {/* Pinned to the map like the rest */}
        <span
          aria-hidden="true"
          className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-ochre shadow-[0_0_0_3px_var(--color-parch-2),0_0_0_4px_var(--color-ochre)]"
        />
        {/* A postcard's stamp corner: a new place every time a verse is kept */}
        <Stamp
          place={stampPlace}
          tone={stampTone}
          w={80}
          h={100}
          label="one verse"
          className="absolute top-5 right-5 hidden rotate-3 sm:block"
        />
        <label htmlFor="quote-text" className="sr-only">
          Verse
        </label>
        <div className="group/field relative border-b-[1.5px] border-rule sm:mr-24">
          <textarea
            id="quote-text"
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit(e)
            }}
            rows={2}
            dir={isRTL(resolvedLanguage) ? 'rtl' : 'ltr'}
            placeholder="Write something worth keeping..."
            className="font-serif block w-full resize-none bg-transparent pb-4 text-[1.7rem] leading-[1.3] text-graphite italic outline-none placeholder:text-umber/55 sm:text-[2rem]"
          />
          <Underline />
        </div>

        <div className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          <div className="group/field relative">
            <label htmlFor="quote-author" className="font-sans block text-[11px] tracking-[0.22em] text-umber uppercase">
              Author
            </label>
            <input
              id="quote-author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="optional"
              className={fieldBase}
            />
            <Underline />
          </div>

          <div className="group/field relative">
            <label htmlFor="quote-language" className="font-sans block text-[11px] tracking-[0.22em] text-umber uppercase">
              Language
            </label>
            <div className="relative">
              <select
                id="quote-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={fieldBase + ' cursor-pointer appearance-none pr-8'}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
                <option value={OTHER}>Other…</option>
              </select>
              <svg
                viewBox="0 0 12 8"
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-0 w-2.5 -translate-y-1/2 text-umber"
              >
                <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <Underline />
          </div>
        </div>

        <AnimatePresence initial={false}>
          {language === OTHER && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <div className="group/field relative mt-6 sm:ml-auto sm:w-[calc(50%-1rem)]">
                <label htmlFor="quote-language-custom" className="sr-only">
                  Custom language
                </label>
                <input
                  id="quote-language-custom"
                  ref={customRef}
                  value={customLanguage}
                  onChange={(e) => setCustomLanguage(e.target.value)}
                  placeholder="Name the language"
                  className={fieldBase}
                />
                <Underline />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between gap-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={justSaved ? 'saved' : 'hint'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className={
                'font-hand text-[1.35rem] leading-none ' +
                (justSaved ? 'text-graphite' : 'text-umber pointer-coarse:invisible')
              }
            >
              {justSaved ? 'pinned to the map' : 'Ctrl + Enter to save'}
            </motion.span>
          </AnimatePresence>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            className="font-hand shrink-0 rounded-[3px_8px_4px_7px] bg-graphite px-7 py-2.5 text-[1.5rem] leading-none text-parch-2 transition-colors duration-300 hover:bg-umber"
          >
            Keep it
          </motion.button>
        </div>
      </motion.form>
    </motion.section>
  )
}
