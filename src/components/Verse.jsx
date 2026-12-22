import { useEffect, useState } from 'react'
import { useQuotes } from '../store/QuotesContext'
import { dirOf, langCode, sizeOf } from '../lib/verses'
import { RibbonIcon } from './icons'
import { useSend } from './Postcard'

export const Text = ({ quote }) => (
  <p className="verse" dir={dirOf(quote)} lang={langCode(quote.language)}>{quote.text}</p>
)

export function KeepButton({ quote }) {
  const { kept, toggleKept } = useQuotes()
  const on = kept.includes(quote.id)
  return (
    <button type="button" className="keep" aria-pressed={on} aria-label={on ? 'Let go of this verse' : 'Keep this verse'} onClick={() => toggleKept(quote.id)}>
      <RibbonIcon on={on} />
    </button>
  )
}

/** Reading, editing or deleting an opened verse. */
export function useVerse(quote, onGone) {
  const { updateQuote, deleteQuote } = useQuotes()
  const [mode, setMode] = useState('read')
  const [draft, setDraft] = useState(quote)
  useEffect(() => setMode('read'), [quote.id])
  return {
    quote, mode, draft, setDraft,
    edit: () => {
      setDraft(quote)
      setMode('edit')
    },
    ask: () => setMode('delete'),
    back: () => setMode('read'),
    save: () => {
      const [text, author, language] = [draft.text.trim(), draft.author.trim(), draft.language.trim()]
      if (!text || !language) return
      updateQuote(quote.id, { text, author, language })
      setMode('read')
    },
    remove: () => {
      deleteQuote(quote.id)
      onGone()
    },
  }
}

export function VerseText({ quote, v }) {
  if (v.mode === 'edit') {
    const field = (key) => ({ value: v.draft[key], onChange: (e) => v.setDraft({ ...v.draft, [key]: e.target.value }) })
    return (
      <div className="verse-edit">
        <label><span>Verse</span><textarea rows={4} dir={dirOf(v.draft)} {...field('text')} /></label>
        <label><span>Author, if you know it</span><input {...field('author')} /></label>
        <label><span>Language</span><input {...field('language')} /></label>
      </div>
    )
  }
  return (
    <blockquote className="open-verse" data-size={sizeOf(quote)} dir={dirOf(quote)} lang={langCode(quote.language)} key={quote.id}>
      {quote.text.split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) ? ' ' : <span key={i} className="w" style={{ '--i': i / 2 }}>{w}</span>))}
    </blockquote>
  )
}

export function VerseActions({ v }) {
  const send = useSend()
  return (
    <div className="verse-actions">
      {v.mode === 'edit' ? (
        <>
          <button type="button" className="btn btn-main" disabled={!v.draft.text.trim() || !v.draft.language.trim()} onClick={v.save}>Save</button>
          <button type="button" className="btn" onClick={v.back}>Cancel</button>
        </>
      ) : v.mode === 'delete' ? (
        <>
          <span>Delete this verse for good?</span>
          <button type="button" className="btn" onClick={v.back}>Keep it</button>
          <button type="button" className="btn btn-danger" onClick={v.remove}>Delete</button>
        </>
      ) : (
        <>
          <button type="button" className="btn" aria-label="Send as a postcard" onClick={() => send(v.quote)}><span className="wide-only">Send as a postcard</span><span className="narrow-only">Postcard</span></button>
          <button type="button" className="btn" onClick={v.edit}>Edit</button>
          <button type="button" className="btn" onClick={v.ask}>Delete</button>
        </>
      )}
    </div>
  )
}
