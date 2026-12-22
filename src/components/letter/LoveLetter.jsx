import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Hibiscus from './Hibiscus'
import { Painting } from '../pictures'
import { reduced } from '../../hooks/useMedia'
import { STARTER_LETTER } from '../../lib/letter'
import { STRIP } from '../../lib/mural'
import { PAPER } from '../../lib/paper'

const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** However long the letter runs, it was folded into panels about this tall, and it opens out one by one. */
const panelsOf = (el) => Math.max(3, Math.round(el.offsetHeight / 640))
function unfold(el, back = false) {
  const n = panelsOf(el)
  const frames = Array.from({ length: n }, (_, i) => ({ clipPath: `inset(0 0 ${100 - ((i + 1) / n) * 100}% 0)`, easing: 'cubic-bezier(.5, 0, .25, 1)' }))
  const duration = Math.min(2800, (n - 1) * (back ? 420 : 620))
  return el.animate(back ? frames.reverse() : frames, { duration, fill: back ? 'both' : 'backwards' })
}

/** The letter: one sheet of cream laid paper, as long as its words need, under the roses. */
export default function LoveLetter({ letter, onSave, onFold }) {
  const [edit, setEdit] = useState(null)
  const [saving, setSaving] = useState(false)
  const [said, setSaid] = useState('')
  const [folding, setFolding] = useState(false)
  const [panels, setPanels] = useState(3)
  const sheet = useRef(null)
  const area = useRef(null)

  useLayoutEffect(() => {
    const el = sheet.current
    const ro = new ResizeObserver(() => setPanels(panelsOf(el)))
    ro.observe(el)
    const move = reduced() ? null : unfold(el)
    return () => {
      ro.disconnect()
      move?.cancel()
    }
  }, [])

  // The page has no last line: the box grows with the writing.
  const grow = () => {
    const el = area.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }
  useLayoutEffect(grow, [edit])
  useEffect(() => {
    if (!edit) return undefined
    window.addEventListener('resize', grow)
    return () => window.removeEventListener('resize', grow)
  }, [edit])

  const save = async () => {
    setSaving(true)
    setSaid('')
    const ok = await onSave(edit)
    setSaving(false)
    if (!ok) {
      setSaid('It couldn’t be kept just now. Your words are still here; try again.')
      return
    }
    setEdit(null)
    setSaid('Kept, just as written, on every device.')
    window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })
  }
  const fold = () => {
    if (folding) return
    setFolding(true)
    if (reduced()) {
      onFold()
      return
    }
    window.scrollTo(0, 0)
    const move = unfold(sheet.current, true)
    // Timed rather than waiting for the animation, which pauses if the page is hidden.
    setTimeout(onFold, move.effect.getTiming().duration + 120)
  }

  const field = (key) => ({ value: edit[key], onChange: (e) => setEdit({ ...edit, [key]: e.target.value }) })
  return (
    <main className="page letter-open">
      <article className="sheet" ref={sheet} style={PAPER} aria-label="A letter">
        <Painting sprigs={STRIP} className="sheet-pic" />
        {Array.from({ length: panels - 1 }, (_, i) => <span key={i} className="sheet-crease" aria-hidden="true" style={{ top: ((i + 1) / panels) * 100 + '%' }} />)}
        {edit ? (
          <>
            <input className="l-date" aria-label="Date" placeholder={today()} {...field('date')} />
            <input className="l-to" aria-label="Greeting" placeholder="My dearest," {...field('to')} />
            <textarea ref={area} className="l-body" aria-label="The letter. A blank line starts a new paragraph." placeholder="Write what you would like to say…" {...field('body')} />
            <input className="l-closing" aria-label="Closing" placeholder="Yours, always," {...field('closing')} />
            <input className="l-from" aria-label="Signed" placeholder="Your name" {...field('from')} />
          </>
        ) : (
          <>
            <p className="l-date">{letter.date || today()}</p>
            {letter.to && <h1 className="l-to">{letter.to}</h1>}
            <div className="l-body">
              {letter.body.trim() ? letter.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p.trim()}</p>) : <p>This page is still blank.</p>}
            </div>
            {letter.closing && <p className="l-closing">{letter.closing}</p>}
            {letter.from && <p className="l-from">{letter.from}</p>}
          </>
        )}
        <Hibiscus wash={false} className="sheet-flower" />
      </article>
      <div className="letter-actions">
        {edit ? (
          <>
            <button type="button" className="btn btn-main" disabled={saving} onClick={save}>{saving ? 'Keeping it…' : 'Save letter'}</button>
            <button type="button" className="btn" disabled={saving} onClick={() => { setEdit(null); setSaid('') }}>Cancel</button>
            <button type="button" className="textlink" disabled={saving} onClick={() => setEdit({ ...STARTER_LETTER })}>Begin again from the first draft</button>
          </>
        ) : (
          <>
            <button type="button" className="btn" onClick={() => { setEdit(letter); setSaid('') }}>Edit letter</button>
            <button type="button" className="btn" disabled={folding} onClick={fold}>Fold it away</button>
          </>
        )}
        <p role="status">{said}</p>
      </div>
    </main>
  )
}
