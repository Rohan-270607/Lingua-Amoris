import { useEffect } from 'react'
import { Link, useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useQuotes } from '../../store/QuotesContext'
import NavBar from './NavBar'
import RouteProgress from './RouteProgress'
import PageTransition from './PageTransition'

/**
 * The persistent shell: the header, and the page beneath it. Both sit outside the
 * AnimatePresence boundary so they never remount between routes — only the page animates.
 *
 * `useOutlet()` (rather than <Outlet />) is what makes the exit animation work: it captures the
 * matched element at render time, so the outgoing page keeps rendering its own content while it
 * leaves instead of instantly swapping to the incoming route.
 */
export default function RootLayout() {
  const location = useLocation()
  const outlet = useOutlet()

  // Every page opens at its masthead, not at the previous page's offset.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="atlas-ground min-h-dvh">
      <RouteProgress />
      <NavBar />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 pb-16 sm:px-10">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>{outlet}</PageTransition>
        </AnimatePresence>
      </div>

      <footer className="mx-auto max-w-[1240px] px-5 pb-12 text-center sm:px-10">
        <Link
          to="/credits"
          className="font-sans text-[11px] tracking-[0.22em] text-umber uppercase underline-offset-4 transition-colors duration-300 hover:text-graphite hover:underline"
        >
          Drawings after photographs · credits
        </Link>
      </footer>

      <WriteFailureNotice />
    </div>
  )
}

/**
 * A failed write already rolls itself back; this is the part that says so, rather than
 * leaving a verse to vanish without explanation.
 */
function WriteFailureNotice() {
  const { writeError, dismissWriteError } = useQuotes()

  useEffect(() => {
    if (!writeError) return
    const t = setTimeout(dismissWriteError, 7000)
    return () => clearTimeout(t)
  }, [writeError, dismissWriteError])

  return (
    <AnimatePresence>
      {writeError && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="font-hand fixed inset-x-0 bottom-8 z-[120] mx-auto flex w-fit max-w-[92vw] items-center gap-4 border-2 border-rust bg-parch-2 px-5 py-3 text-[1.25rem] leading-tight text-rust shadow-[0_18px_30px_-16px_rgba(0,0,0,0.6)]"
        >
          <span>{writeError}</span>
          <button
            type="button"
            onClick={dismissWriteError}
            className="shrink-0 text-umber transition-colors duration-300 hover:text-graphite"
            aria-label="Dismiss"
          >
            &#10005;
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
