import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import PassportCover from '../components/journal/PassportCover'
import IdentityPage from '../components/journal/IdentityPage'
import Entry from '../components/journal/Entry'
import PlacesAtlas from '../components/journal/PlacesAtlas'
import { useQuotes } from '../store/QuotesContext'
import { useJournal } from '../hooks/useJournal'
import { buildPages, placeCounts } from '../lib/journal'

const OPEN_KEY = 'lingua-amoris.journal.open'

const readOpen = () => {
  try {
    return window.sessionStorage.getItem(OPEN_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * The journal: a passport-style cover that opens onto the keeper's page, then every verse set down
 * by month as it was added — with a stamp, a note in the margin if there is one — and the atlas of
 * places found so far.
 */
export default function Journal() {
  const { quotes, languages, loading, loadError, retryLoad } = useQuotes()
  const { keeper, notes, setKeeper, setNote } = useJournal()
  const [opened, setOpened] = useState(readOpen)
  const [newestFirst, setNewestFirst] = useState(true)

  const open = () => {
    try {
      window.sessionStorage.setItem(OPEN_KEY, '1')
    } catch {
      /* the cover simply shows again next visit */
    }
    setOpened(true)
  }
  const close = () => {
    try {
      window.sessionStorage.removeItem(OPEN_KEY)
    } catch {
      /* nothing to forget */
    }
    setOpened(false)
  }

  const pages = useMemo(() => buildPages(quotes, newestFirst), [quotes, newestFirst])
  const counts = useMemo(() => placeCounts(quotes), [quotes])

  return (
    <div className="pt-8 pb-6 sm:pt-12">
      <AnimatePresence mode="wait" initial={false}>
        {!opened ? (
          <motion.div key="cover" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <PassportCover onOpen={open} entries={loading || loadError ? null : quotes.length} />
          </motion.div>
        ) : (
          <motion.div
            key="pages"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {loadError ? (
              <div role="alert" className="flex flex-col items-center py-16 text-center">
                <p className="font-serif text-[1.7rem] text-graphite italic">The journal can&rsquo;t be reached just now.</p>
                <button
                  type="button"
                  onClick={retryLoad}
                  className="font-hand mt-6 rounded-[3px_8px_4px_7px] bg-graphite px-6 py-2.5 text-[1.4rem] leading-none text-parch-2 transition-colors duration-300 hover:bg-burgundy"
                >
                  Try again
                </button>
              </div>
            ) : loading ? (
              <p className="hush font-hand py-16 text-center text-[1.6rem] text-umber">Turning to the first page…</p>
            ) : (
              <>
                <IdentityPage
                  quotes={quotes}
                  tongues={languages.length}
                  places={counts.size}
                  keeper={keeper}
                  onKeeper={setKeeper}
                />

                <nav aria-label="Journal sections" className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a href="#entries" className="font-hand text-[1.3rem] text-umber underline decoration-rule decoration-2 underline-offset-[6px] hover:text-graphite">
                    The entries
                  </a>
                  <span aria-hidden="true" className="text-rule">&middot;</span>
                  <a href="#atlas" className="font-hand text-[1.3rem] text-umber underline decoration-rule decoration-2 underline-offset-[6px] hover:text-graphite">
                    The atlas
                  </a>
                  <span aria-hidden="true" className="text-rule">&middot;</span>
                  <button type="button" onClick={close} className="font-hand text-[1.3rem] text-umber underline decoration-rule decoration-2 underline-offset-[6px] hover:text-graphite">
                    Close the passport
                  </button>
                </nav>

                {/* ------------------------------------------------ entries ---- */}
                <section id="entries" aria-label="Entries" className="mx-auto mt-14 max-w-[680px] scroll-mt-24">
                  {quotes.length === 0 ? (
                    <div className="py-10 text-center">
                      <p className="font-serif text-[1.7rem] text-graphite italic">Nothing written yet.</p>
                      <Link to="/add" className="font-hand mt-3 inline-block text-[1.5rem] text-umber underline decoration-rule decoration-2 underline-offset-[6px] hover:text-graphite">
                        Add the first verse
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-rule pb-3">
                        <h2 className="font-sans text-[11px] tracking-[0.28em] text-umber uppercase">
                          {quotes.length} {quotes.length === 1 ? 'entry' : 'entries'}
                        </h2>
                        <button
                          type="button"
                          onClick={() => setNewestFirst((v) => !v)}
                          className="font-hand text-[1.25rem] leading-none text-umber transition-colors duration-300 hover:text-graphite"
                        >
                          {newestFirst ? 'newest first' : 'oldest first'} &#8645;
                        </button>
                      </div>

                      {pages.map((month) => (
                        <div key={month.key} className="mb-6">
                          <h3 className="font-title mb-6 text-[clamp(1.5rem,4vw,2.1rem)] leading-none tracking-[0.05em] text-graphite">
                            {month.title}
                          </h3>
                          <div className="border-l border-dashed border-graphite/40">
                            {month.entries.map((entry) => (
                              <Entry
                                key={entry.quote.id}
                                entry={entry}
                                note={notes[entry.quote.id]}
                                onSaveNote={setNote}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </section>

                {/* ------------------------------------------------- atlas ---- */}
                <div id="atlas" className="mt-16 scroll-mt-24 border-t border-rule pt-12">
                  <PlacesAtlas counts={counts} />
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
