import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EPIGRAPH, EPIGRAPH_EN } from '../Epigraph'
import { useSend } from '../Postcard'
import { Text } from '../Verse'
import { ArrowIcon, BackIcon } from '../icons'
import { Cropped, Cut } from '../pictures'
import KeepOnline from './KeepOnline'
import Note from './Note'
import Pressed, { Dried } from './Pressed'
import Ribbon from './Ribbon'
import { reduced, useNarrow } from '../../hooks/useMedia'
import { TIMES, condition, fade, howLong, later } from '../../lib/ageing'
import { byMonth, timeOfDay, weekday } from '../../lib/journal'
import { UNTIES } from '../../lib/ribbon'
import { MARBLE, ROSES, SILK } from '../../lib/roses'
import { roseOf, shortDate, sizeOf } from '../../lib/verses'
import { useQuotes } from '../../store/QuotesContext'

function Plate({ journal, now }) {
  const { quotes, languages, numbers } = useQuotes()
  const [newest, first] = [quotes[0], quotes.at(-1)]
  return (
    <div className="bk-page bk-plate">
      <div className="bk-rule">
        <Pressed n={newest ? roseOf(numbers, newest.id) : 0} age={newest ? fade(newest.createdAt, now) : 0} />
        <label><span>This book is kept by</span>
          <input value={journal.keeper} maxLength={40} placeholder="Your name" onChange={(e) => journal.setKeeper(e.target.value)} />
        </label>
        <p>
          {quotes.length} {quotes.length === 1 ? 'verse' : 'verses'} in {languages.length} {languages.length === 1 ? 'language' : 'languages'},
          {first ? ' since ' + shortDate(first.createdAt) : ' from today'}
        </p>
        <KeepOnline journal={journal} />
      </div>
    </div>
  )
}

function Contents({ months, starts, indexAt, newest, setNewest, turnTo }) {
  return (
    <div className="bk-page bk-contents">
      <h1>What bloomed, and when</h1>
      <ol>
        {months.map((m, i) => (
          <li key={m.title}><button type="button" onClick={() => turnTo(starts[i])}><b>{m.title}</b><span>{m.entries.length} {m.entries.length === 1 ? 'verse' : 'verses'}</span><i>{starts[i] + 1}</i></button></li>
        ))}
        <li><button type="button" onClick={() => turnTo(indexAt)}><b>Roses</b><span>all of them</span><i>{indexAt + 1}</i></button></li>
      </ol>
      <div className="bk-order" role="group" aria-label="Order">
        <button type="button" aria-pressed={newest} onClick={() => setNewest(true)}>Newest first</button>
        <button type="button" aria-pressed={!newest} onClick={() => setNewest(false)}>Oldest first</button>
      </div>
      <span className="bk-pressed" style={{ '--age': 0.9 }} aria-hidden="true"><Dried n={6} age={0.92} /></span>
    </div>
  )
}

function Entry({ journal, entry, no, now }) {
  const { numbers } = useQuotes()
  const { quote, first, month } = entry
  const send = useSend()
  const d = new Date(quote.createdAt)
  const age = fade(quote.createdAt, now)
  return (
    <article className="bk-page bk-entry" data-lay={entry.lay} data-size={sizeOf(quote)}>
      <Pressed n={roseOf(numbers, quote.id)} age={age} />
      <header>
        <b>{d.getDate()}</b>
        <p>{month ?? d.toLocaleDateString('en-GB', { month: 'long' })}<span>{weekday(d)}, {timeOfDay(d)}</span></p>
      </header>
      <div className="bk-said">
        <Text quote={quote} />
        <p className="by">{quote.author || 'Anonymous'}</p>
        <p className="bk-tongue">{first ? 'The first in ' + quote.language : quote.language}. Pressed {howLong(quote.createdAt, now)}, {condition(age)}.</p>
        <button type="button" className="textlink" onClick={() => send(quote)}>Send as a postcard</button>
      </div>
      <Note key={quote.id} note={journal.notes[quote.id]} save={(note) => journal.setNote(quote.id, note)} />
      <span className="bk-no">{no}</span>
    </article>
  )
}

function Found({ now, ahead, setAhead }) {
  const { quotes } = useQuotes()
  const n = Math.min(quotes.length, ROSES.length)
  return (
    <div className="bk-page bk-found">
      <h2>{n} of {ROSES.length} roses pressed</h2>
      <ul>
        {ROSES.map((p, i) => (
          <li key={p.name} data-missing={i >= n || undefined}>
            {i < n ? <Dried n={i} age={fade(quotes.at(-1 - i).createdAt, now)} /> : <span />}
            <p>{i < n ? p.name : 'Not yet found'}</p>
          </li>
        ))}
      </ul>
      <div className="bk-order" role="group" aria-label="See the whole book as it will look">
        {TIMES.map(([days, name]) => <button key={days} type="button" aria-pressed={ahead === days} onClick={() => setAhead(days)}>{name}</button>)}
      </div>
    </div>
  )
}

const Blank = ({ add }) => (
  <div className="bk-page bk-blank">
    <p>This page is waiting.</p>
    <button type="button" className="textlink" onClick={add}>Add the next verse</button>
  </div>
)

const End = ({ close }) => (
  <div className="bk-page bk-end">
    <p lang="fr">{EPIGRAPH}</p>
    <p>{EPIGRAPH_EN}</p>
    <p>George Sand</p>
    <button type="button" className="textlink" onClick={close}>Close the book</button>
  </div>
)

/**
 * The journal is one object from beginning to end: a bound book tied with ribbon. Untying it, its
 * cover swings on the hinge, the marbled leaf follows, and every page after that is a real leaf with
 * a front and a back. On a phone the same book is read one page at a time.
 */
export default function Book({ journal, journalOpen, setJournalOpen }) {
  const { quotes } = useQuotes()
  const navigate = useNavigate()
  const single = useNarrow()
  const [newest, setNewest] = useState(true)
  const months = useMemo(() => byMonth(quotes, newest), [quotes, newest])
  const [at, setAt] = useState(0)
  const [stage, setStage] = useState(journalOpen ? 2 : 0)
  const [loose, setLoose] = useState(journalOpen)
  // The roses dry with their verses. The last pages can show the whole book as it will be later on.
  const [today] = useState(() => Date.now())
  const [ahead, setAhead] = useState(0)
  const now = today + later(ahead)
  const timers = useRef([])
  const room = useRef(null)
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const { pages, starts, indexAt } = useMemo(() => {
    const list = [{ kind: 'plate' }, { kind: 'contents' }]
    const begin = []
    let n = 0
    months.forEach((m) => {
      begin.push(list.length)
      m.entries.forEach((e, i) => list.push({ kind: 'entry', ...e, month: i ? undefined : m.title, lay: n++ % 4 }))
    })
    if (list.length % 2) list.push({ kind: 'blank' })
    const found = list.length
    list.push({ kind: 'found' }, { kind: 'end' })
    return { pages: list, starts: begin, indexAt: found }
  }, [months])

  const here = Math.min(at, pages.length - 1)
  const step = single ? 1 : 2
  const spread = single ? here : here - (here % 2)
  const turned = stage < 2 ? stage : 2 + spread / step
  const total = 2 + pages.length / step

  // Which leaves are in the air, so a long jump riffles through them one after another.
  const [move, setMove] = useState({ was: turned, now: turned })
  if (move.now !== turned) setMove({ was: move.now, now: turned })
  const delayOf = (i) => {
    const { was, now } = move
    const [lo, hi] = [Math.min(was, now), Math.max(was, now)]
    if (i < lo || i >= hi) return 0
    return (now > was ? i - lo : hi - 1 - i) * Math.min(110, 700 / (hi - lo))
  }

  const after = (fn, ms) => timers.current.push(setTimeout(fn, reduced() ? 0 : ms))
  const open = () => {
    if (loose) return
    setAt(0)
    setLoose(true)
    after(() => setStage(1), UNTIES * 0.9)
    after(() => {
      setStage(2)
      setJournalOpen(true)
      room.current?.focus({ preventScroll: true })
    }, UNTIES * 0.9 + 1100)
  }
  const close = () => {
    setStage(0)
    setJournalOpen(false)
    setAhead(0)
    after(() => setLoose(false), 1500)
  }
  const turnTo = (p) => setAt(Math.max(0, Math.min(pages.length - 1, p)))
  const next = () => turnTo(spread + step)
  const prev = () => turnTo(spread - step)
  const last = spread + step >= pages.length

  const keys = useRef(null)
  keys.current = { next, prev, on: stage === 2 }
  useEffect(() => {
    const key = (e) => {
      if (!keys.current.on || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
      if (e.key === 'ArrowRight') keys.current.next()
      if (e.key === 'ArrowLeft') keys.current.prev()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const from = useRef(null)
  const swipe = {
    onTouchStart: (e) => (from.current = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) ? null : [e.touches[0].clientX, e.touches[0].clientY]),
    onTouchEnd: (e) => {
      if (!from.current || stage < 2) return
      const dx = e.changedTouches[0].clientX - from.current[0]
      const dy = e.changedTouches[0].clientY - from.current[1]
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) (dx < 0 ? next : prev)()
    },
  }

  const page = (i) => {
    const p = pages[i]
    if (!p) return null
    if (p.kind === 'plate') return <Plate {...{ journal, now }} />
    if (p.kind === 'contents') return <Contents {...{ months, starts, indexAt, newest, setNewest, turnTo }} />
    if (p.kind === 'entry') return <Entry {...{ journal, now }} entry={p} no={i + 1} />
    if (p.kind === 'found') return <Found {...{ now, ahead, setAhead }} />
    if (p.kind === 'blank') return <Blank add={() => navigate('/add')} />
    return <End close={close} />
  }
  const marble = <Cropped className="bk-marble" p={MARBLE} />
  const leaves = Array.from({ length: total }, (_, i) => {
    if (i === 0) return { front: <Cropped className="bk-binding" p={SILK} />, back: marble }
    if (i === 1) return { front: marble, back: single ? null : 0 }
    return single ? { front: i - 2, back: null } : { front: 2 * i - 3, back: 2 * i - 2 }
  })
  const face = (f, side, i) => {
    const shown = side === 'front' ? turned === i : turned === i + 1 && !single
    const near = i >= Math.min(move.was, turned) - 2 && i <= Math.max(move.was, turned) + 1
    return (
      <div className={'bk-face bk-' + side} inert={!shown} data-turning={i >= Math.min(move.was, move.now) && i < Math.max(move.was, move.now) ? move.now : undefined}>
        {typeof f === 'number' ? near && page(f) : f}
        {typeof f === 'number' && stage === 2 && (side === 'front' ? !last : spread > 0) && (
          <button type="button" className="bk-corner" tabIndex={-1} aria-hidden="true" onClick={side === 'front' ? next : prev} />
        )}
      </div>
    )
  }
  const tabOf = (i) => {
    const mine = [leaves[i].front, leaves[i].back].filter((x) => typeof x === 'number')
    const k = starts.findIndex((s) => mine.includes(s))
    return k < 0 ? null : (
      <button key="tab" type="button" className="bk-tab" style={{ '--k': k }} onClick={() => turnTo(starts[k])} aria-label={'Go to ' + months[k].title}>
        <span>{months[k].title.slice(0, 3)}</span><span>{months[k].title.slice(0, 3)}</span>
      </button>
    )
  }

  return (
    <main className="bk-room" ref={room} tabIndex={-1} data-loose={loose || undefined} data-stage={stage} aria-label="Journal" {...swipe}>
      <div className="bk-strewn" aria-hidden="true">{[7, 5, 6].map((n, i) => <Cut key={n} p={ROSES[n]} className={'bk-lie bk-lie-' + i} />)}</div>
      <div className="bk-desk">
        <div className="bk" data-single={single || undefined}>
          <div className="bk-board">{marble}</div>
          <div className="bk-edge" style={{ '--n': total - turned }} />
          {stage > 0 && !single && <div className="bk-edge bk-edge-l" style={{ '--n': Math.max(0, turned - 1) }} />}
          {leaves.map((l, i) => (
            <div key={i} className={'bk-leaf' + (i ? '' : ' bk-cover')} data-turned={turned > i || undefined} style={{ '--z': (turned > i ? i : total - i) * 0.5 + 'px', transitionDelay: delayOf(i) + 'ms' }}>
              {face(l.front, 'front', i)}
              {face(l.back, 'back', i)}
              {i > 1 && !single && tabOf(i)}
            </div>
          ))}
          <Cut p={ROSES[1]} className="bk-tucked" aria-hidden="true" />
          <Ribbon loose={loose} />
          {stage === 0 && <button type="button" className="bk-open" onClick={open} disabled={loose} aria-label="Open the journal" />}
        </div>
      </div>
      {stage === 2 ? (
        <div className="bk-bar">
          <button type="button" className="icon-btn" aria-label="Previous page" disabled={spread === 0} onClick={prev}><BackIcon /></button>
          <p aria-live="polite">{single ? `Page ${here + 1}` : `Pages ${spread + 1} and ${spread + 2}`} of {pages.length}</p>
          <button type="button" className="icon-btn" aria-label="Next page" disabled={last} onClick={next}><ArrowIcon /></button>
          {ahead > 0
            ? <button type="button" className="textlink" onClick={() => setAhead(0)}>Back to today</button>
            : <button type="button" className="textlink" onClick={close}>Close the book</button>}
        </div>
      ) : (
        <p className="bk-bar bk-cue" data-off={loose || undefined}>Untie the ribbon to open the book</p>
      )}
    </main>
  )
}
