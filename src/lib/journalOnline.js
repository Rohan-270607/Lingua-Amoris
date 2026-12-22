import { isSupabaseConfigured, supabase } from './supabase'

/**
 * The journal's private shelf in the database. The letter's password is asked for once on each
 * device; the database answers with a long random key, and only that key is remembered here.
 */
const KEY = 'lingua-amoris.journal.key'

export const canKeepOnline = isSupabaseConfigured

export function readKey() {
  try {
    return window.localStorage.getItem(KEY)
  } catch {
    return null
  }
}
export function forgetKey() {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* nothing was kept */
  }
}

const ask = async (name, args) => {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw error
  return data
}

/** Resolves to the device's key, or null if the password is wrong. */
export async function linkDevice(passcode) {
  const key = await ask('link_journal', { passcode })
  if (!key) return null
  window.localStorage.setItem(KEY, key)
  return key
}

/** Resolves to `{ keeper, notes }`, or null if this device is no longer allowed in. */
export const openJournal = (key) => ask('open_journal', { device_key: key })

/** Both resolve to false if this device is no longer allowed in. */
export const saveNote = (key, id, note) =>
  ask('save_journal_note', { device_key: key, verse: String(id), words: note?.text ?? '', feeling: note?.mood ?? '' })
export const saveKeeper = (key, keeper) => ask('save_journal_keeper', { device_key: key, name: keeper })

const same = (a, b) => (a?.text ?? '') === (b?.text ?? '') && (a?.mood ?? '') === (b?.mood ?? '')

/**
 * Put this device's journal and the online one together. Changes made here that have not gone up
 * yet win; everything else follows the online copy. The first time a device joins, nothing it holds
 * is dropped: a note only it has goes up, and two different notes on one verse are kept as one.
 */
export function merge(local, remote) {
  const { joining } = local
  const notes = { ...remote.notes }
  const waiting = {}
  Object.entries(local.notes ?? {}).forEach(([id, mine]) => {
    const theirs = remote.notes[id]
    if (same(mine, theirs) || (!joining && !local.waiting?.[id])) return
    waiting[id] = true
    notes[id] = joining && theirs
      ? { text: [...new Set([theirs.text, mine.text].filter(Boolean))].join('\n\n').slice(0, 1300), mood: theirs.mood || mine.mood || '' }
      : mine
  })
  // A note taken away here while offline still has to be taken away online.
  if (!joining) {
    Object.keys(local.waiting ?? {}).forEach((id) => {
      if (local.notes?.[id]) return
      delete notes[id]
      waiting[id] = true
    })
  }
  const mineLeads = joining ? !remote.keeper && Boolean(local.keeper) : Boolean(local.keeperWaiting)
  return { keeper: mineLeads ? local.keeper : remote.keeper, keeperWaiting: mineLeads, notes, waiting }
}
