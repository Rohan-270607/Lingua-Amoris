import { useEffect } from 'react'
import { useQuotes } from '../store/QuotesContext'
import { CloseIcon } from './icons'

/** A failed write already rolls itself back; this says so, rather than letting a verse vanish unexplained. */
export function WriteNotice() {
  const { writeError, dismissWriteError } = useQuotes()
  useEffect(() => {
    if (!writeError) return undefined
    const t = setTimeout(dismissWriteError, 7000)
    return () => clearTimeout(t)
  }, [writeError, dismissWriteError])
  if (!writeError) return null
  return (
    <div className="notice" role="alert">
      <p>{writeError}</p>
      <button type="button" className="icon-btn" aria-label="Dismiss" onClick={dismissWriteError}><CloseIcon /></button>
    </div>
  )
}

export function Unreachable({ what }) {
  const { retryLoad } = useQuotes()
  return (
    <div className="nothing" role="alert">
      <p className="nothing-say">{what} can’t be reached just now.</p>
      <p>Your verses are safe, and nothing has been deleted.</p>
      <button type="button" className="btn btn-main" onClick={retryLoad}>Try again</button>
      <p className="nothing-why">If it stays this way, the database may have been paused for inactivity and needs restoring in Supabase.</p>
    </div>
  )
}
