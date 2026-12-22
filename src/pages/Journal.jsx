import { useState } from 'react'
import { Unreachable } from '../components/Notices'
import Book from '../components/journal/Book'
import { useJournal } from '../hooks/useJournal'
import { useQuotes } from '../store/QuotesContext'

const OPEN_KEY = 'lingua-amoris.journal.open'

/** The book stays open for this visit, so coming back to it doesn't mean untying it again. */
function useOpened() {
  const [opened, setOpened] = useState(() => {
    try {
      return window.sessionStorage.getItem(OPEN_KEY) === '1'
    } catch {
      return false
    }
  })
  const change = (on) => {
    try {
      if (on) window.sessionStorage.setItem(OPEN_KEY, '1')
      else window.sessionStorage.removeItem(OPEN_KEY)
    } catch {
      /* it is simply tied up again next time */
    }
    setOpened(on)
  }
  return [opened, change]
}

export default function Journal() {
  const { loading, loadError } = useQuotes()
  const journal = useJournal()
  const [journalOpen, setJournalOpen] = useOpened()
  if (loadError) return <main className="page"><Unreachable what="The journal" /></main>
  if (loading) return <main className="page"><p className="nothing hush" role="status">Finding the book…</p></main>
  return <Book {...{ journal, journalOpen, setJournalOpen }} />
}
