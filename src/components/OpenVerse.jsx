import { useEffect, useMemo, useRef } from 'react'
import { useQuotes } from '../store/QuotesContext'
import { useDialog } from '../hooks/useDialog'
import { useNarrow } from '../hooks/useMedia'
import { spread } from '../lib/mural'
import { ROSES } from '../lib/roses'
import { roseOf, shortDate } from '../lib/verses'
import { ArrowIcon, BackIcon, CloseIcon } from './icons'
import { Painting } from './pictures'
import { KeepButton, VerseActions, VerseText, useVerse } from './Verse'

const NONE = []

/** A verse opened out: two leaves of the screen, the words on one and their own rose on the other. */
export default function OpenVerse({ list, id, setId }) {
  const { numbers } = useQuotes()
  const quote = list.find((q) => q.id === id)
  const close = () => setId(null)
  const ref = useDialog(close)
  const v = useVerse(quote, close)
  const n = roseOf(numbers, id)
  const narrow = useNarrow()
  const sprigs = useMemo(() => spread(n, narrow ? 0.96 : 1), [n, narrow])

  // Step to the next verse, in whatever order the screen is showing.
  const step = (by) => {
    const at = list.findIndex((q) => q.id === id)
    if (list.length > 1) setId(list[(at + by + list.length) % list.length].id)
  }
  const steps = useRef(step)
  steps.current = step
  useEffect(() => {
    const key = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
      if (e.key === 'ArrowRight') steps.current(1)
      if (e.key === 'ArrowLeft') steps.current(-1)
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [])

  return (
    <div className="rs-open" role="dialog" aria-modal="true" aria-label={'Verse by ' + (quote.author || 'Anonymous')} tabIndex={-1} ref={ref}>
      <div className="rs-pair" key={id}>
        <div className="rs-words">
          <Painting at={0} sprigs={narrow ? NONE : sprigs} seed={n} />
          <div className="rs-ink">
            <VerseText quote={quote} v={v} />
            {v.mode !== 'edit' && (
              <>
                <p className="by">{quote.author || 'Anonymous'}</p>
                <p className="rs-when">{quote.language}, kept {shortDate(quote.createdAt)} beside <i>{ROSES[n].name}</i></p>
              </>
            )}
            <VerseActions v={v} />
          </div>
        </div>
        <div className="rs-rose"><Painting at={1} sprigs={sprigs} seed={n + 1} /></div>
      </div>
      <div className="rs-tools">
        <KeepButton quote={quote} />
        <button type="button" className="icon-btn" aria-label="Previous verse" onClick={() => step(-1)}><BackIcon /></button>
        <button type="button" className="icon-btn" aria-label="Next verse" onClick={() => step(1)}><ArrowIcon /></button>
        <button type="button" className="icon-btn" aria-label="Close" onClick={close}><CloseIcon /></button>
      </div>
    </div>
  )
}
