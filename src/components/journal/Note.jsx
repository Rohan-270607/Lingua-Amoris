import { useState } from 'react'
import { MOODS } from '../../lib/journal'

/** A note in the margin of a verse, and the mood it was written in. */
export default function Note({ note, save }) {
  const [draft, setDraft] = useState(null)
  if (!draft) {
    return (
      <div className="note">
        {note?.text && <p className="note-text">{note.text}</p>}
        {note?.mood && <span className="mood">{note.mood}</span>}
        <button type="button" className="textlink" onClick={() => setDraft({ text: note?.text ?? '', mood: note?.mood ?? '' })}>
          {note ? 'Edit note' : 'Add a note in the margin'}
        </button>
      </div>
    )
  }
  return (
    <div className="note note-edit">
      <label><span className="sr">Your note</span>
        <textarea autoFocus rows={3} maxLength={600} value={draft.text} placeholder="Where were you? What did it remind you of?" onChange={(e) => setDraft({ ...draft, text: e.target.value })} />
      </label>
      <div className="moods" role="group" aria-label="Mood">
        {MOODS.map((m) => (
          <button key={m} type="button" aria-pressed={draft.mood === m} onClick={() => setDraft({ ...draft, mood: draft.mood === m ? '' : m })}>{m}</button>
        ))}
      </div>
      <div className="note-actions">
        <button type="button" className="btn btn-main" onClick={() => { save(draft); setDraft(null) }}>Keep the note</button>
        <button type="button" className="btn" onClick={() => setDraft(null)}>Cancel</button>
      </div>
    </div>
  )
}
