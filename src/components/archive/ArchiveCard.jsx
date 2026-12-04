import { motion } from 'framer-motion'
import Sketch from '../Sketch'
import { isRTL } from '../../lib/languages'
import { provenance } from '../../lib/archive'
import { placeForId, shapeForId, tiltForId, toneForId } from '../../lib/places'
import { TONES } from '../../lib/tones'

const ASPECT = { arch: 0.85, round: 1, plate: 1.3 }

function ArrowIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function BookmarkIcon({ filled, ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M6.5 4h11v16.5L12 16.8 6.5 20.5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * One verse on the map: a pin, a pencil study of the place it is drawn after, the line itself, and
 * who said it. The arrow is the only thing that opens it — the card is not a button.
 */
export default function ArchiveCard({ quote, index, bookmarked, onToggleBookmark, onOpen }) {
  const place = placeForId(quote.id)
  const shape = shapeForId(quote.id)
  const rtl = isRTL(quote.language)
  const ink = TONES[toneForId(quote.id)]

  return (
    <motion.article
      data-card
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, delay: Math.min(index * 0.05, 0.5) }}
      style={{ '--tilt': tiltForId(quote.id) + 'deg', borderTop: '3px solid ' + ink }}
      className="plate pinned relative z-10 p-4 pb-5"
    >
      {/* The pin the route runs through */}
      <span
        data-pin
        aria-hidden="true"
        className="absolute -top-2.5 right-5 z-10 h-3.5 w-3.5 rounded-full"
        style={{ backgroundColor: ink, boxShadow: '0 0 0 3px var(--color-parch-2), 0 0 0 4px ' + ink }}
      />

      <div className={shape === 'round' ? 'mx-auto w-[74%]' : ''}>
        <Sketch place={place} aspect={ASPECT[shape]} shape={shape} feather={shape === 'plate' ? 'vignette' : 'none'} delay={Math.min(index * 0.12, 1.2)} />
      </div>

      <div className="mt-3 text-center">
        <p className="font-title truncate text-[1.05rem] leading-none tracking-[0.08em]" style={{ color: ink }}>
          {place.name}
        </p>
        <p className="font-sans mt-1.5 text-[10px] tracking-[0.2em] text-umber uppercase">{place.coord}</p>
      </div>

      <div className="font-sans mt-4 flex items-center gap-3 text-[10.5px] tracking-[0.2em] text-umber uppercase">
        <span className="whitespace-nowrap" style={{ color: ink }}>
          Pl. {String(index + 1).padStart(2, '0')}
        </span>
        <span aria-hidden="true" className="h-px flex-1 border-t border-dashed border-rule" />
        <span className="truncate">{quote.language}</span>
      </div>

      <blockquote
        dir={rtl ? 'rtl' : 'ltr'}
        className={
          'font-serif mt-3 text-[1.55rem] leading-[1.3] whitespace-pre-line text-graphite italic ' +
          (rtl ? 'text-right' : 'text-left')
        }
      >
        {quote.text}
      </blockquote>

      <footer className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-hand truncate text-[1.5rem] leading-none text-graphite">
            {quote.author || 'Anonymous'}
          </p>
          <p className="font-sans mt-1 truncate text-[10.5px] tracking-[0.16em] text-umber uppercase">
            {provenance(quote.createdAt)}
          </p>
        </div>

        <div className="-mr-2 -mb-2 flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onToggleBookmark(quote.id)}
            aria-pressed={bookmarked}
            style={bookmarked ? { color: ink } : undefined}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this'}
            className={
              'grid h-10 w-10 place-items-center rounded-full transition-colors duration-300 ' +
              (bookmarked ? '' : 'text-umber/70 hover:text-graphite')
            }
          >
            <BookmarkIcon filled={bookmarked} className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => onOpen(quote.id)}
            aria-haspopup="dialog"
            aria-label={
              'Open ' + (quote.author ? 'the verse by ' + quote.author : 'this verse') + ', ' + quote.language
            }
            className="group/open grid h-10 w-10 place-items-center rounded-full border-[1.5px] border-graphite text-graphite transition-colors duration-300 hover:bg-graphite hover:text-parch-2 focus-visible:bg-graphite focus-visible:text-parch-2"
          >
            <ArrowIcon className="h-4 w-4 -rotate-45 transition-transform duration-500 ease-[var(--ease-expo)] group-hover/open:rotate-0" />
          </button>
        </div>
      </footer>
    </motion.article>
  )
}
