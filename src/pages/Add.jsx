import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Text } from '../components/Verse'
import { Cut, Painting } from '../components/pictures'
import { LANGUAGES, isRTL } from '../lib/languages'
import { PORTRAIT } from '../lib/mural'
import { ROSES } from '../lib/roses'
import { roseOf } from '../lib/verses'
import { useQuotes } from '../store/QuotesContext'

export default function Add() {
  const { addQuote, deleteQuote, quotes, numbers } = useQuotes()
  const [d, setD] = useState({ text: '', author: '', language: 'English', other: '' })
  const [added, setAdded] = useState([])
  const mine = quotes.filter((q) => added.includes(q.id))
  const other = d.language === 'Other'
  const language = (other ? d.other : d.language).trim()
  const ready = Boolean(d.text.trim() && language)
  const field = (key) => ({ value: d[key], onChange: (e) => setD({ ...d, [key]: e.target.value }) })
  const submit = (e) => {
    e.preventDefault()
    if (!ready) return
    const quote = addQuote({ text: d.text.trim(), author: d.author.trim(), language })
    setAdded((a) => [quote.id, ...a].slice(0, 3))
    setD({ ...d, text: '', author: '' })
  }
  return (
    <main className="page add">
      <figure className="add-pic"><Painting sprigs={PORTRAIT} /></figure>
      <form onSubmit={submit}>
        <h1>Add a new verse</h1>
        <p className="lede">Any language. The verse matters more than the spelling.</p>
        <label className="f f-text"><span>The verse</span>
          <textarea
            rows={4} dir={isRTL(language) ? 'rtl' : 'ltr'} placeholder="Write it as you remember it" {...field('text')}
            onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && submit(e)}
          />
        </label>
        <div className="f-row">
          <label className="f"><span>Who said it, if you know</span><input placeholder="Anonymous" {...field('author')} /></label>
          <label className="f"><span>Language</span>
            <select {...field('language')}>
              {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              <option value="Other">Other…</option>
            </select>
          </label>
          {other && <label className="f"><span>Which one?</span><input autoFocus {...field('other')} /></label>}
        </div>
        <button className="btn btn-main" disabled={!ready}>Add the verse</button>
        <p role="status">{mine.length > 0 && <>Added. It is on the first leaf of the screen. <Link to="/archive">See it there</Link></>}</p>
      </form>
      {mine.length > 0 && (
        <section className="added" aria-label="Added this visit">
          {mine.map((q) => (
            <article key={q.id}>
              <Cut p={ROSES[roseOf(numbers, q.id)]} />
              <div>
                <Text quote={q} />
                <p className="by">{q.author || 'Anonymous'}, {q.language}</p>
                <button type="button" className="textlink" onClick={() => deleteQuote(q.id)}>Take it back</button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}
