import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import ArchiveCard from '../components/archive/ArchiveCard'
import VerseLetter from '../components/VerseLetter'
import Compass from '../components/Compass'
import { OBJECTS } from '../components/Objects'
import { useQuotes } from '../store/QuotesContext'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { EASE_OUT } from '../lib/motion'
import { placeForId } from '../lib/places'

// The epigraph, and what it says for anyone who wants it plainly.
const EPIGRAPH_TRANSLATION = 'There is only one happiness in this life: to love and be loved.'
const EPIGRAPH_SOURCE = 'George Sand'

// "cafe" finds "café". Only the combining marks in U+0300 to U+036F are removed, so vowel signs
// in Hindi, Tamil and Arabic are never damaged.
const fold = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .normalize('NFC')
    .toLowerCase()

function SearchIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  )
}

/** One heading in the rail. The chosen one is inked in and underlined; the rest are pencil. */
function Chip({ children, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        'font-hand rounded-[3px_8px_4px_7px] border-[1.5px] px-3.5 py-1.5 text-[1.25rem] leading-none whitespace-nowrap transition-colors duration-300 ' +
        (active
          ? 'border-graphite bg-graphite text-parch-2'
          : 'border-rule text-umber hover:border-graphite hover:text-graphite')
      }
    >
      {children}
    </button>
  )
}

/** A dotted route that runs from pin to pin, in the order the verses are laid out. */
function Route({ containerRef, version }) {
  const pathRef = useRef(null)
  const [d, setD] = useState('')

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return undefined

    const compute = () => {
      const origin = el.getBoundingClientRect()
      const pins = [...el.querySelectorAll('[data-pin]')]
      let path = ''
      let prev = null
      pins.forEach((pin) => {
        const r = pin.getBoundingClientRect()
        const x = r.left - origin.left + r.width / 2
        const y = r.top - origin.top + r.height / 2
        path += prev
          ? ` C${prev.x + 90} ${prev.y + 120},${x - 90} ${y - 120},${x} ${y}`
          : `M${x} ${y}`
        prev = { x, y }
      })
      setD(pins.length > 1 ? path : '')
    }

    compute()
    const observer = new ResizeObserver(compute)
    observer.observe(el)
    window.addEventListener('resize', compute)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', compute)
    }
  }, [containerRef, version])

  // The route is drawn in once, from the first pin onward.
  useLayoutEffect(() => {
    if (!d || !pathRef.current || pathRef.current.dataset.drawn) return
    pathRef.current.dataset.drawn = '1'
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(
      pathRef.current,
      { clipPath: 'inset(0 100% 0 0)' },
      { clipPath: 'inset(0 0% 0 0)', duration: 3, delay: 0.8, ease: 'power1.inOut' },
    )
  }, [d])

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible">
      <path
        ref={pathRef}
        d={d}
        fill="none"
        stroke="#5e1a28"
        strokeWidth="1.6"
        strokeDasharray="2 8"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  )
}

/**
 * The archive: the epigraph, a rail of languages, and the verses laid out as places on a map,
 * joined by a dotted route. Opening one unfolds it as a letter rather than navigating away.
 * Reached by swiping up off the cover at "/".
 */
export default function Archive() {
  const { quotes, languages, loading, loadError, retryLoad, deleteQuote, updateQuote } = useQuotes()

  const [showTranslation, setShowTranslation] = useState(false)
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('All')
  const [onlyKept, setOnlyKept] = useState(false)
  const [openId, setOpenId] = useState(null)
  const [bookmarks, setBookmarks] = useLocalStorage('lingua-amoris.bookmarks', [])
  const gridRef = useRef(null)
  // One keepsake sits at the edge of the map; which one is the visit's small surprise.
  const [keepsake] = useState(() => OBJECTS[Math.floor(Math.random() * OBJECTS.length)])

  const toggleBookmark = (id) =>
    setBookmarks((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))

  // Numbers come from a verse's place in the whole archive, so filtering the view never
  // renumbers the cards.
  const accession = useMemo(() => {
    const map = new Map()
    quotes.forEach((q, i) => map.set(q.id, i))
    return map
  }, [quotes])

  const visible = useMemo(() => {
    const q = fold(query.trim())
    return quotes.filter((quote) => {
      if (language !== 'All' && quote.language !== language) return false
      if (onlyKept && !bookmarks.includes(quote.id)) return false
      if (!q) return true
      return (
        fold(quote.text).includes(q) || fold(quote.author || '').includes(q) || fold(quote.language).includes(q)
      )
    })
  }, [quotes, query, language, onlyKept, bookmarks])

  // The map's legend: how much has been charted so far.
  const placesCharted = useMemo(() => new Set(quotes.map((q) => placeForId(q.id).key)).size, [quotes])

  const filtering = query.trim() !== '' || language !== 'All' || onlyKept

  const openQuote = quotes.find((q) => q.id === openId) ?? null
  const closeLetter = useCallback(() => setOpenId(null), [])

  return (
    <div>
      {/* ------------------------------------------------- epigraph ---- */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
        className="pt-10 pb-10 sm:pt-14"
      >
        <div className="cartouche mx-auto max-w-[780px] px-6 py-8 text-center sm:px-12 sm:py-10">
          <Compass className="absolute -top-9 -right-5 h-20 w-20 text-graphite/80 sm:-top-10 sm:-right-8 sm:h-28 sm:w-28" />
          <h1 className="font-serif mx-auto max-w-[34rem] text-balance text-[clamp(1.35rem,3.4vw,2rem)] leading-snug text-graphite italic">
            &laquo; Il n&rsquo;y a qu&rsquo;un bonheur dans la vie, c&rsquo;est d&rsquo;aimer et d&rsquo;&ecirc;tre aim&eacute;. &raquo;
          </h1>

          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            aria-expanded={showTranslation}
            className="font-hand mt-3 text-[1.35rem] leading-none text-umber underline decoration-rule decoration-2 underline-offset-[6px] transition-colors duration-300 hover:text-graphite"
          >
            {showTranslation ? 'hide translation' : 'see translation'}
          </button>

          <AnimatePresence initial={false}>
            {showTranslation && (
              <motion.div
                key="epigraph-translation"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
                className="overflow-hidden"
              >
                <p className="font-hand pt-4 text-[1.6rem] leading-tight text-graphite">
                  {EPIGRAPH_TRANSLATION}
                </p>
                <p className="font-sans mt-1 text-[11px] tracking-[0.24em] text-umber uppercase">
                  &mdash; {EPIGRAPH_SOURCE}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      {/* ----------------------------------------------------- rail ---- */}
      {quotes.length > 0 && (
        <div className="mb-10 flex flex-col items-center gap-4">
          <label className="relative block w-full max-w-sm">
            <span className="sr-only">Search the archive</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 text-umber" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a verse, a name, a language…"
              className="font-serif w-full border-b-[1.5px] border-rule bg-transparent py-2.5 pr-8 pl-7 text-[16px] text-graphite italic outline-none transition-colors duration-300 hover:border-umber focus:border-graphite"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-0 grid h-8 w-8 -translate-y-1/2 place-items-center text-umber transition-colors duration-300 hover:text-graphite"
              >
                <CloseIcon className="h-3 w-3" />
              </button>
            )}
          </label>

          <div className="flex flex-wrap justify-center gap-2">
            <Chip active={language === 'All'} onClick={() => setLanguage('All')}>
              All ({quotes.length})
            </Chip>
            {languages.map((lang) => (
              <Chip key={lang.name} active={language === lang.name} onClick={() => setLanguage(lang.name)}>
                {lang.name} ({lang.count})
              </Chip>
            ))}
            {bookmarks.length > 0 && (
              <Chip active={onlyKept} onClick={() => setOnlyKept((v) => !v)}>
                &#9733; Kept ({bookmarks.length})
              </Chip>
            )}
          </div>

          <p className="font-sans flex items-center gap-3 px-4 text-center text-[10px] tracking-[0.26em] text-balance text-umber uppercase">
            <span aria-hidden="true" className="hidden h-px w-8 shrink-0 bg-rule sm:block" />
            {quotes.length} {quotes.length === 1 ? 'verse' : 'verses'} &middot; {languages.length}{' '}
            {languages.length === 1 ? 'tongue' : 'tongues'} &middot; {placesCharted}{' '}
            {placesCharted === 1 ? 'place' : 'places'} charted
            <span aria-hidden="true" className="hidden h-px w-8 shrink-0 bg-rule sm:block" />
          </p>
        </div>
      )}

      {/* ----------------------------------------------------- map ---- */}
      {loadError ? (
        <div role="alert" className="flex flex-col items-center py-16 text-center">
          <p className="font-serif text-[1.7rem] text-graphite italic">The archive can&rsquo;t be reached just now.</p>
          <p className="font-hand mt-2 text-[1.5rem] text-umber">Your verses are safe &mdash; nothing has been deleted.</p>
          <button
            type="button"
            onClick={retryLoad}
            className="font-hand mt-6 rounded-[3px_8px_4px_7px] bg-graphite px-6 py-2.5 text-[1.4rem] leading-none text-parch-2 transition-colors duration-300 hover:bg-burgundy"
          >
            Try again
          </button>
          <p className="font-sans mt-6 max-w-xs text-[12px] leading-relaxed text-umber">
            If it stays this way, the database may have been paused for inactivity and needs restoring in Supabase.
          </p>
        </div>
      ) : loading ? (
        <p className="hush font-hand py-16 text-center text-[1.6rem] text-umber">Unrolling the map…</p>
      ) : visible.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-serif text-[1.7rem] text-graphite italic">
            {filtering ? 'Nothing under that heading.' : 'Nothing kept yet.'}
          </p>
          {filtering && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setLanguage('All')
                setOnlyKept(false)
              }}
              className="font-hand mt-3 text-[1.5rem] text-umber underline decoration-rule decoration-2 underline-offset-[6px] transition-colors duration-300 hover:text-graphite"
            >
              Clear the filters
            </button>
          )}
        </div>
      ) : (
        <div ref={gridRef} className="relative">
          <Route containerRef={gridRef} version={visible.length + '|' + language + '|' + onlyKept + '|' + query} />
          <div className="relative z-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((quote) => (
              <div key={quote.id} className="lg:[&:nth-child(3n+2)]:mt-10 lg:[&:nth-child(3n)]:-mt-3">
                <ArchiveCard
                  quote={quote}
                  index={accession.get(quote.id) ?? 0}
                  bookmarked={bookmarks.includes(quote.id)}
                  onToggleBookmark={toggleBookmark}
                  onOpen={setOpenId}
                />
              </div>
            ))}
          </div>

          {/* The edge of the known map */}
          <div className="relative z-10 mt-20 flex flex-col items-center text-center">
            <span aria-hidden="true" className="h-10 border-l border-dashed border-graphite/50" />
            <div aria-hidden="true" className="mt-3 h-[72px]" style={{ width: (keepsake.w / keepsake.h) * 72 }}>
              <keepsake.Component className="block h-full w-full" />
            </div>
            <p className="font-title mt-4 text-[1.35rem] tracking-[0.1em] text-graphite">Here be more verses</p>
            <p className="font-hand mt-1 text-[1.4rem] leading-tight text-umber">
              The map runs out here. It needn&rsquo;t.
            </p>
            <Link
              to="/add"
              className="font-hand mt-4 rounded-[3px_8px_4px_7px] border-[1.5px] border-graphite px-5 py-2 text-[1.3rem] leading-none text-graphite transition-colors duration-300 hover:bg-graphite hover:text-parch-2"
            >
              Chart another &rarr;
            </Link>
          </div>
        </div>
      )}

      {openQuote && (
        <VerseLetter
          key={openQuote.id}
          quote={openQuote}
          index={accession.get(openQuote.id) ?? 0}
          onClose={closeLetter}
          onDelete={deleteQuote}
          onUpdate={updateQuote}
        />
      )}
    </div>
  )
}
