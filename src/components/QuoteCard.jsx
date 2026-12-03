import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sketch from './Sketch'
import { isRTL } from '../lib/languages'
import { placeForId } from '../lib/places'

const EASE_OUT = [0.16, 1, 0.3, 1]
const CONFIRM_TIMEOUT = 3200

function TrashIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...props}>
      <path d="M4 7h16M10 11v6M14 11v6" strokeLinecap="round" />
      <path
        d="M6 7l1 12.2A1.8 1.8 0 0 0 8.8 21h6.4a1.8 1.8 0 0 0 1.8-1.8L18 7M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * A card for the entries added this visit. The same paper as the map, with a withdraw control
 * where the archive has its open arrow.
 */
export default function QuoteCard({ quote, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const place = placeForId(quote.id)
  const rtl = isRTL(quote.language)

  // A confirm state that quietly gives up rather than nagging.
  useEffect(() => {
    if (!confirming) return undefined
    const t = setTimeout(() => setConfirming(false), CONFIRM_TIMEOUT)
    return () => clearTimeout(t)
  }, [confirming])

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.3, ease: 'easeIn' } }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
      onHoverEnd={() => setConfirming(false)}
      className="plate relative flex h-full flex-col p-4"
    >
      <div className="mx-auto w-[46%]">
        <Sketch place={place} aspect={1} shape="round" />
      </div>

      <header className="font-sans mt-3 flex items-center justify-between gap-3 text-[11px] tracking-[0.2em] text-umber uppercase">
        <span className="truncate">{quote.language}</span>

        <AnimatePresence mode="wait" initial={false}>
          {confirming ? (
            <motion.span
              key="confirm"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="font-hand flex items-center gap-2 text-[1.2rem] tracking-normal normal-case"
            >
              <span className="text-umber">Remove?</span>
              <button
                type="button"
                onClick={() => onDelete(quote.id)}
                className="rounded-[3px_8px_4px_7px] border-[1.5px] border-rust px-3 py-1 leading-none text-rust transition-colors duration-300 hover:bg-rust hover:text-parch-2"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-[3px_8px_4px_7px] border-[1.5px] border-rule px-3 py-1 leading-none text-umber transition-colors duration-300 hover:border-graphite hover:text-graphite"
              >
                No
              </button>
            </motion.span>
          ) : (
            <motion.button
              key="trash"
              type="button"
              onClick={() => setConfirming(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              aria-label={'Delete verse' + (quote.author ? ' by ' + quote.author : '')}
              className="-m-2 grid h-10 w-10 place-items-center rounded-full text-umber transition-colors duration-300 hover:text-rust"
            >
              <TrashIcon className="h-[18px] w-[18px]" />
            </motion.button>
          )}
        </AnimatePresence>
      </header>

      <blockquote
        dir={rtl ? 'rtl' : 'ltr'}
        className={
          'font-serif mt-3 flex-1 text-[1.5rem] leading-[1.3] whitespace-pre-line text-graphite italic ' +
          (rtl ? 'text-right' : 'text-left')
        }
      >
        {quote.text}
      </blockquote>

      <p className="font-hand mt-4 truncate text-[1.5rem] leading-none text-graphite">
        {quote.author || 'Anonymous'}
      </p>
    </motion.article>
  )
}
