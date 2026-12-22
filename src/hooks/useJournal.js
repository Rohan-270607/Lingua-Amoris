import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { JOURNAL_KEY } from '../lib/journal'
import { canKeepOnline, forgetKey, linkDevice, merge, openJournal, readKey, saveKeeper, saveNote } from '../lib/journalOnline'

const EMPTY = { keeper: '', notes: {} }

/**
 * The journal's own writing: who the keeper is, and a note (and a mood) for each verse. It is always
 * written in this browser first. Once the device has been linked it is also kept online; whatever
 * has not been sent yet is listed in `waiting` (and `keeperWaiting`) and goes up at the next chance.
 *
 * `online` is 'unavailable', 'off', 'busy', 'on' or 'waiting'.
 */
export function useJournal() {
  const [data, setData] = useLocalStorage(JOURNAL_KEY, EMPTY)
  const [key, setKey] = useState(() => (canKeepOnline ? readKey() : null))
  const [status, setStatus] = useState(key ? 'busy' : 'off')

  // The newest copy, readable at once by the queue below without waiting for a render.
  const latest = useRef(data)
  latest.current = data
  const change = useCallback(
    (how) => {
      latest.current = how(latest.current)
      setData(latest.current)
    },
    [setData],
  )

  const unlink = useCallback(() => {
    forgetKey()
    setKey(null)
    setStatus('off')
  }, [])

  // One thing at a time: an answer from the database can then never be older than a change that has
  // already been crossed off as sent.
  const queue = useRef(Promise.resolve())
  const inTurn = useCallback((job) => {
    queue.current = queue.current.then(async () => {
      setStatus('busy')
      try {
        setStatus(await job())
      } catch {
        setStatus('waiting')
      }
    })
    return queue.current
  }, [])

  /** Send everything that is waiting. A piece changed again on its way stays on the list. */
  const flush = useCallback(
    async (withKey) => {
      for (;;) {
        const { waiting = {}, keeperWaiting, keeper, notes } = latest.current
        const [id] = Object.keys(waiting)
        if (id === undefined && !keeperWaiting) return 'on'
        const note = notes[id]
        const taken = id === undefined ? await saveKeeper(withKey, keeper) : await saveNote(withKey, id, note)
        if (!taken) {
          unlink()
          return 'off'
        }
        if (id === undefined) change((now) => (now.keeper === keeper ? { ...now, keeperWaiting: false } : now))
        else {
          change((now) => {
            if (now.notes[id] !== note) return now
            const left = { ...now.waiting }
            delete left[id]
            return { ...now, waiting: left }
          })
        }
      }
    },
    [change, unlink],
  )

  const sync = useCallback(
    (withKey) =>
      inTurn(async () => {
        const remote = await openJournal(withKey)
        if (!remote) {
          unlink()
          return 'off'
        }
        change((now) => merge(now, { keeper: remote.keeper ?? '', notes: remote.notes ?? {} }))
        return flush(withKey)
      }),
    [change, flush, inTurn, unlink],
  )

  // Read the online copy on arrival, and again whenever the page is come back to.
  useEffect(() => {
    if (!key) return undefined
    sync(key)
    const back = () => document.visibilityState === 'visible' && sync(key)
    document.addEventListener('visibilitychange', back)
    window.addEventListener('online', back)
    return () => {
      document.removeEventListener('visibilitychange', back)
      window.removeEventListener('online', back)
    }
  }, [key, sync])

  // Give the last keystroke a moment, so a name is not sent letter by letter.
  const soon = useRef()
  const sendSoon = useCallback(() => {
    if (!key) return
    clearTimeout(soon.current)
    soon.current = setTimeout(() => inTurn(() => flush(key)), 700)
  }, [flush, inTurn, key])

  const setKeeper = useCallback(
    (keeper) => {
      change((now) => ({ ...now, keeper, keeperWaiting: Boolean(key) }))
      sendSoon()
    },
    [change, key, sendSoon],
  )

  const setNote = useCallback(
    (id, note) => {
      change((now) => {
        const notes = { ...now.notes }
        if (!note.text.trim() && !note.mood) delete notes[id]
        else notes[id] = { text: note.text.trim(), mood: note.mood || '' }
        return { ...now, notes, waiting: key ? { ...now.waiting, [id]: true } : now.waiting }
      })
      sendSoon()
    },
    [change, key, sendSoon],
  )

  /** Resolves to true, or to false if the password is wrong; rejects if it could not be asked. */
  const link = useCallback(
    async (passcode) => {
      const made = await linkDevice(passcode)
      if (!made) return false
      // Remembered with the notes, so that a first meeting cut short is still a first meeting.
      change((now) => ({ ...now, joining: true }))
      setStatus('busy')
      setKey(made)
      return true
    },
    [change],
  )

  return {
    keeper: data.keeper ?? '',
    notes: data.notes ?? {},
    setKeeper,
    setNote,
    online: canKeepOnline ? status : 'unavailable',
    link,
    unlink,
    retry: useCallback(() => key && sync(key), [key, sync]),
  }
}
