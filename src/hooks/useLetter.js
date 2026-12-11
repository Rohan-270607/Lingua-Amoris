import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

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

/**
 * The letter's own words, kept in this browser only (never in the shared database). Anything the
 * writer has not changed falls back to the starter, so an old save still opens cleanly.
 */
export function useLetter() {
  const [saved, setSaved] = useLocalStorage('lingua-amoris.letter.v1', null)
  const letter = { ...STARTER_LETTER, ...(saved && typeof saved === 'object' ? saved : {}) }

  const save = useCallback(
    (next) =>
      setSaved({
        to: String(next.to ?? '').trim(),
        body: String(next.body ?? '').replace(/\r\n/g, '\n').trim(),
        closing: String(next.closing ?? '').trim(),
        from: String(next.from ?? '').trim(),
        date: String(next.date ?? '').trim(),
      }),
    [setSaved],
  )

  return { letter, save }
}
