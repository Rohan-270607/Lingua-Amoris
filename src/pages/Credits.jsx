import { motion } from 'framer-motion'
import { MIST, PLACES } from '../lib/places'
import { EASE_OUT } from '../lib/motion'

/**
 * Every picture in the archive is drawn after a photograph from Wikimedia Commons. The licences
 * ask for the photographer's name, so here they all are.
 */
export default function Credits() {
  const all = [...PLACES, MIST]

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
      className="mx-auto max-w-2xl pt-10 pb-6 sm:pt-14"
    >
      <p className="font-sans text-[11px] tracking-[0.3em] text-umber uppercase">Credits</p>
      <h1 className="font-title mt-3 text-[clamp(2rem,6vw,3.2rem)] leading-none tracking-[0.05em] text-graphite">
        Drawings after photographs
      </h1>
      <p className="font-serif mt-5 text-[1.15rem] leading-relaxed text-graphite">
        Each picture on the map is a pencil study drawn, on your own device, after a real photograph
        from Wikimedia Commons. The photographs belong to their makers and are used under the
        licences below.
      </p>

      <ul className="mt-8 space-y-5 border-t border-rule pt-6">
        {all.map((p) => (
          <li key={p.key} className="font-serif text-[1.05rem] leading-snug text-graphite">
            {p.name && <span className="font-title mr-2 tracking-[0.05em]">{p.name}</span>}
            <span className="font-sans block text-[12px] leading-relaxed text-umber">
              {p.photo.title} &mdash; {p.photo.artist}, {p.photo.license} (
              <a
                href={p.photo.page}
                target="_blank"
                rel="noreferrer"
                className="text-inkblue underline underline-offset-2 hover:text-burgundy"
              >
                Wikimedia Commons
              </a>
              )
            </span>
          </li>
        ))}
      </ul>
    </motion.section>
  )
}
