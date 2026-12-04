import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import QuoteForm from '../components/QuoteForm'
import QuoteCard from '../components/QuoteCard'
import { useQuotes } from '../store/QuotesContext'
import { EASE_OUT } from '../lib/motion'

export default function Add() {
  const { addQuote, deleteQuote } = useQuotes()
  const [justAdded, setJustAdded] = useState([])
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const handleAdd = (draft) => {
    const quote = addQuote(draft)
    setJustAdded((prev) => [quote, ...prev].slice(0, 3))
    setToast(quote.language)
  }

  // Keep the on-page preview honest if something is deleted from it.
  const handleDelete = (id) => {
    deleteQuote(id)
    setJustAdded((prev) => prev.filter((q) => q.id !== id))
  }

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
        className="flex flex-col items-center px-2 pt-10 pb-8 text-center sm:pt-14"
      >
        <p className="font-sans text-[11px] tracking-[0.3em] text-umber uppercase">One more for the map</p>
        <h1 className="font-title mt-3 text-[clamp(2rem,6vw,3.4rem)] leading-none tracking-[0.05em] text-graphite">
          Plot a new verse
        </h1>
        <p className="font-hand mt-3 text-[1.6rem] leading-tight text-umber">
          Any language. The verse matters more than the spelling.
        </p>
      </motion.section>

      <QuoteForm onAdd={handleAdd} />

      <AnimatePresence>
        {justAdded.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="mt-16 w-full border-t border-rule pt-6"
          >
            <div className="mb-8 flex items-baseline justify-between gap-4">
              <h2 className="font-sans text-[11px] tracking-[0.28em] text-umber uppercase">Added this visit</h2>
              <Link
                to="/archive"
                className="group font-hand text-[1.4rem] leading-none text-umber transition-colors duration-300 hover:text-graphite"
              >
                See the map
                <span className="ml-2 inline-block transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-1">
                  &rarr;
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {justAdded.map((quote) => (
                  <QuoteCard key={quote.id} quote={quote} onDelete={handleDelete} />
                ))}
              </AnimatePresence>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Save confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="font-hand fixed inset-x-0 bottom-8 z-50 mx-auto flex w-fit items-center gap-5 border-2 border-graphite bg-parch-2 px-6 py-3 text-[1.4rem] leading-none text-graphite shadow-[0_18px_30px_-16px_rgba(0,0,0,0.6)]"
          >
            <span>Kept in {toast}</span>
            <Link to="/archive" className="text-verdigris underline decoration-verdigris/40 decoration-2 underline-offset-4 transition-colors hover:text-graphite">
              View
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
