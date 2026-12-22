import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Epigraph from '../components/Epigraph'
import Nav from '../components/Nav'
import OpenVerse from '../components/OpenVerse'
import { Unreachable } from '../components/Notices'
import { KeepButton, Text } from '../components/Verse'
import { RibbonIcon } from '../components/icons'
import { Night, Painting } from '../components/pictures'
import { reduced } from '../hooks/useMedia'
import { NIGHT_CLIMB, wander } from '../lib/mural'
import { sizeOf } from '../lib/verses'
import { useQuotes } from '../store/QuotesContext'

/** A plain wheel walks along the screen. */
function useWalk(ref, search, showing) {
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    // Another language starts again from the first leaf.
    el.scrollLeft = 0
    const still = reduced()
    let goal = null
    let frame = 0
    const tick = () => {
      frame = 0
      if (goal == null) return
      const left = goal - el.scrollLeft
      if (Math.abs(left) < 1.5) {
        goal = null
        return
      }
      el.scrollLeft += Math.sign(left) * Math.max(1, Math.abs(left) * 0.16)
      frame = requestAnimationFrame(tick)
    }
    const wheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || el.scrollWidth <= el.clientWidth) return
      e.preventDefault()
      const by = e.deltaMode ? e.deltaY * 32 : e.deltaY
      if (still) {
        el.scrollLeft += by
        return
      }
      goal = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, (goal ?? el.scrollLeft) + by * 1.15))
      frame ||= requestAnimationFrame(tick)
    }
    const letGo = () => (goal = null)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', letGo)
    el.addEventListener('keydown', letGo)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('pointerdown', letGo)
      el.removeEventListener('keydown', letGo)
    }
  }, [ref, search, showing])
}

function Languages({ language, setLanguage, onlyKept, setOnlyKept }) {
  const { languages, quotes, kept } = useQuotes()
  return (
    <div className="langs" role="group" aria-label="Filter by language">
      {[{ name: 'All', count: quotes.length }, ...languages].map((l) => (
        <button key={l.name} type="button" aria-pressed={language === l.name} onClick={() => setLanguage(l.name)}>
          {l.name} <span>{l.count}</span>
        </button>
      ))}
      <button type="button" aria-pressed={onlyKept} onClick={() => setOnlyKept((v) => !v)}>
        <RibbonIcon on={onlyKept} /> Kept <span>{quotes.filter((q) => kept.includes(q.id)).length}</span>
      </button>
    </div>
  )
}

/** How far down each card sits, in widths of a leaf, and how far across in %. */
const DOWN = [0.55, 0.74, 0.46, 0.84, 0.62, 0.42, 0.78, 0.5]
const ACROSS = [46, 55, 50, 44, 57, 49]

/** The archive: a folding screen of glass, one verse laid on each leaf. */
export default function Archive() {
  const { quotes, kept, numbers, loading, loadError } = useQuotes()
  const [language, setLanguage] = useState('All')
  const [onlyKept, setOnlyKept] = useState(false)
  const [id, setId] = useState(null)
  const track = useRef(null)
  const visible = useMemo(
    () => quotes.filter((q) => (language === 'All' || q.language === language) && (!onlyKept || kept.includes(q.id))),
    [quotes, kept, language, onlyKept],
  )
  const n = visible.length
  // A short answer still leaves a whole screen standing.
  const leaves = Math.max(n, 5)
  const sprigs = useMemo(() => wander(leaves), [leaves])
  useWalk(track, language + onlyKept, n > 0)

  const clear = () => {
    setLanguage('All')
    setOnlyKept(false)
  }
  const empty = () => {
    if (loading) return <p className="nothing hush" role="status">Unfolding the screen…</p>
    if (loadError) return <Unreachable what="The archive" />
    return (
      <div className="nothing">
        <p className="nothing-say">{quotes.length ? 'Nothing under that heading.' : 'Nothing kept yet.'}</p>
        {quotes.length ? <button type="button" className="btn" onClick={clear}>Show every verse</button> : <Link className="btn" to="/add">Add the first verse</Link>}
      </div>
    )
  }

  return (
    <main className="rs-room">
      <aside className="rs-rail">
        <Night sprigs={NIGHT_CLIMB} strength={0.62} />
        <Nav />
        <Epigraph />
        {quotes.length > 0 && <Languages {...{ language, setLanguage, onlyKept, setOnlyKept }} />}
      </aside>
      {n === 0 ? empty() : (
        <div className="rs-track" ref={track} tabIndex={0} role="region" aria-label="The rose screen. Scroll sideways for more verses.">
          <div className="rs-screen">
            {Array.from({ length: leaves }, (_, i) => {
              const q = visible[i]
              const k = q ? numbers.get(q.id) ?? 0 : 0
              return (
                <div key={i} className="rs-leaf" data-lean={i % 2 ? 'back' : 'fore'}>
                  <div className="rs-face">
                    <Painting at={i} sprigs={sprigs} />
                    {q && (
                      <article className="rs-slip" key={q.id} data-paper={k % 4} data-size={sizeOf(q)} style={{ '--down': DOWN[k % 8], '--x': ACROSS[k % 6] + '%' }}>
                        <div className="rs-paper">
                          <button type="button" className="cover-btn" aria-label={'Open: ' + q.text} onClick={() => setId(q.id)} />
                          <Text quote={q} />
                          <p className="by">{q.author || 'Anonymous'}<span>{q.language}</span></p>
                          <KeepButton quote={q} />
                        </div>
                      </article>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {id && visible.some((q) => q.id === id) && <OpenVerse list={visible} id={id} setId={setId} />}
    </main>
  )
}
