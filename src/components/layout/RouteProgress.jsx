import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE_OUT } from '../../lib/motion'

/** A dotted line drawn across the top of the page on every navigation, like a route on a map. */
export default function RouteProgress() {
  const { pathname } = useLocation()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 700)
    return () => clearTimeout(t)
  }, [pathname])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={pathname}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1 }}
          exit={{ opacity: 0 }}
          transition={{ scaleX: { duration: 0.65, ease: EASE_OUT }, opacity: { duration: 0.3 } }}
          className="pointer-events-none fixed inset-x-0 top-0 z-60 h-[3px] origin-left"
          style={{
            backgroundImage: 'radial-gradient(circle, #2d2a24 1.2px, transparent 1.6px)',
            backgroundSize: '8px 3px',
          }}
        />
      )}
    </AnimatePresence>
  )
}
