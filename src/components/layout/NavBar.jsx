import { Link, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { EASE_OUT } from '../../lib/motion'

function Arrow(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * The header: the name set in small capitals, the index, and the one filled button. It sits on
 * a veil of parchment so the map shows faintly through as you scroll.
 */
export default function NavBar() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
      className="sticky top-0 z-40 border-b border-rule/70 bg-parch/85 backdrop-blur-md"
    >
      <nav className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-5 py-3.5 sm:px-10">
        <Link
          to="/"
          aria-label="Lingua Amoris — home"
          className="font-title text-[1.05rem] tracking-[0.07em] whitespace-nowrap text-graphite sm:text-[1.3rem]"
        >
          Lingua Amoris
        </Link>

        <div className="flex items-center gap-0 sm:gap-3">
          <NavLink
            to="/archive"
            className={({ isActive }) =>
              'font-hand px-2 py-2 text-[1.3rem] sm:px-3 leading-none transition-colors duration-300 ' +
              (isActive ? 'text-graphite underline decoration-burgundy decoration-2 underline-offset-[6px]' : 'text-umber hover:text-graphite')
            }
          >
            Index
          </NavLink>

          <NavLink
            to="/journal"
            className={({ isActive }) =>
              'font-hand px-2 py-2 text-[1.3rem] sm:px-3 leading-none transition-colors duration-300 ' +
              (isActive ? 'text-graphite underline decoration-burgundy decoration-2 underline-offset-[6px]' : 'text-umber hover:text-graphite')
            }
          >
            Journal
          </NavLink>

          <Link
            to="/add"
            className="group font-hand flex items-center gap-2 rounded-[3px_8px_4px_7px] bg-graphite px-4 py-2 text-[1.25rem] leading-none whitespace-nowrap text-parch-2 transition-colors duration-300 hover:bg-burgundy"
          >
            <span className="hidden sm:inline">Add a verse</span>
            <span className="sm:hidden">Add</span>
            <Arrow className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-0.5" />
          </Link>
        </div>
      </nav>
    </motion.header>
  )
}
