import { isSupabaseConfigured, supabase } from './supabase'

/** What the letter says until its writer replaces it. Paragraphs are separated by a blank line. */
export const STARTER_LETTER = {
  to: 'My dearest,',
  body: [
    'I have never been good at saying the things that matter aloud, so I have set them down here, where they can be read slowly and more than once.',
    'You are the quiet in the middle of my loudest days. I find myself keeping small things for you: a line from a book, a pressed flower, the last light of an evening. None of it means anything until I think of you.',
    'I remember the first time I noticed the way you laugh — not the polite laugh, the real one, the one that arrives before you can stop it. I think I have been collecting those ever since, the way other people collect stamps or shells.',
    'There are days when the world is too much, and on those days I think of you the way you think of a window in a warm room: not to go anywhere, only to know that the light is there.',
    'I want to tell you about the ordinary things, too. That I save the better half of things for you without thinking. That a song in a shop can stop me in the middle of an aisle. That your name has become a word I am careful with, the way one is careful with something kept for a long time.',
    'If I could give you anything, I would give you the feeling of being known completely and loved anyway. I would give you mornings that ask nothing of you. I would give you every version of me that is kinder because of you.',
    'This page can go on as long as there are words, and there are always more words. So I will stop here for now, not because I have finished, but because some things are better said in person, with your hand in mine.',
    'Whatever else changes, know this: I am glad of you, and I am yours, in every language I know and in the ones I have yet to learn.',
  ].join('\n\n'),
  closing: 'Yours, always,',
  from: 'Your own',
  date: '',
}

/** Where the letter used to live, before it was kept online: this browser only. */
const LOCAL_KEY = 'lingua-amoris.letter.v1'

const tidy = (raw = {}) => ({
  to: String(raw.to ?? '').trim(),
  body: String(raw.body ?? '').replace(/\r\n/g, '\n').trim(),
  closing: String(raw.closing ?? '').trim(),
  from: String(raw.from ?? '').trim(),
  date: String(raw.date ?? '').trim(),
})

/** A letter saved in this browser by the earlier version of the page, if there is one. */
export function readLocalLetter() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(LOCAL_KEY))
    return saved && typeof saved === 'object' ? tidy({ ...STARTER_LETTER, ...saved }) : null
  } catch {
    return null
  }
}

/**
 * Save the letter. Online, the database checks the password before it writes anything; the
 * password itself is never part of the site's code.
 */
export async function saveLetter(passcode, letter) {
  const clean = tidy(letter)
  if (!isSupabaseConfigured) {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(clean))
    return clean
  }
  const { data, error } = await supabase.rpc('save_letter', { passcode, letter: clean })
  if (error) throw error
  return tidy(data)
}

/**
 * Try a password. Resolves to `{ letter }` if it is right and `null` if it is wrong; rejects only
 * when the letter can't be reached at all.
 *
 * The first time it opens anywhere, a letter that was written in this browser before the letter
 * lived online is carried up with it, so nothing written earlier is lost.
 */
export async function openLetter(passcode) {
  if (!isSupabaseConfigured) {
    // Only for a checkout with no database set up: the password then comes from the local .env.
    const expected = import.meta.env.VITE_LETTER_PASSCODE
    if (!expected || passcode !== expected) return null
    return { letter: readLocalLetter() ?? { ...STARTER_LETTER } }
  }

  const { data, error } = await supabase.rpc('open_letter', { passcode })
  if (error) throw error
  if (!data) return null
  if (data.saved) return { letter: tidy(data) }

  const local = readLocalLetter()
  if (local) {
    const carried = await saveLetter(passcode, local).catch(() => null)
    return { letter: carried ?? local }
  }
  return { letter: { ...STARTER_LETTER } }
}
