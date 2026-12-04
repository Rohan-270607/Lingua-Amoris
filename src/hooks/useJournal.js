import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

/**
 * The journal's own writing: who the keeper is, and a note (and a mood) for each verse. This lives
 * in this browser only, so it never touches the shared database.
 */
export function useJournal() {
  const [data, setData] = useLocalStorage('lingua-amoris.journal.v1', { keeper: '', notes: {} })

  const setKeeper = useCallback(
    (keeper) => setData((prev) => ({ ...prev, keeper })),
    [setData],
  )

  const setNote = useCallback(
    (id, note) =>
      setData((prev) => {
        const notes = { ...prev.notes }
        if (!note.text.trim() && !note.mood) delete notes[id]
        else notes[id] = { text: note.text.trim(), mood: note.mood || '' }
        return { ...prev, notes }
      }),
    [setData],
  )

  return { keeper: data.keeper ?? '', notes: data.notes ?? {}, setKeeper, setNote }
}
