import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Compass from '../components/Compass'
import { EASE_OUT } from '../lib/motion'

const pill =
  'font-hand rounded-[3px_8px_4px_7px] border-[1.5px] px-6 py-2.5 text-[1.5rem] leading-none transition-colors duration-300'

export default function NotFound() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE_OUT }}
      className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center py-20 text-center"
    >
      <Compass className="h-28 w-28 text-graphite/80" />
      <p className="font-sans mt-6 text-[11px] tracking-[0.3em] text-umber uppercase">404</p>
      <h1 className="font-title mt-2 text-[clamp(2.2rem,7vw,3.6rem)] leading-none tracking-[0.05em] text-graphite">
        Uncharted territory
      </h1>
      <p className="font-hand mt-4 max-w-sm text-[1.6rem] leading-tight text-umber">
        This page was never written. Some things get lost in translation; this one got lost before it had a language at all.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className={pill + ' border-graphite bg-graphite text-parch-2 hover:bg-umber'}>
          Back to the beginning
        </Link>
        <Link to="/archive" className={pill + ' border-graphite text-graphite hover:bg-graphite hover:text-parch-2'}>
          The archive
        </Link>
      </div>
    </motion.section>
  )
}
