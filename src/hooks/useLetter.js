import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

/** What the letter says until its writer replaces it. Paragraphs are separated by a blank line. */
export const STARTER_LETTER = {
  to: 'My dearest,',
  body: [
    'I have never been good at saying the things that matter aloud, so I have set them down here, where they can be read slowly and more than once.',
    'You are the quiet in the middle of my loudest days. I find myself keeping small things for you: a line from a book, a pressed flower, the last light of an evening. None of it means anything until I think of you.',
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
