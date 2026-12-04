import { motion } from 'framer-motion'
import Stamp from '../Stamp'
import { PLACES } from '../../lib/places'
import { TONES, TONE_NAMES } from '../../lib/tones'

/** A slot in the atlas that has not been filled yet: pale paper with the same perforations. */
function EmptySlot() {
  return (
    <div aria-hidden="true" style={{ width: 90, height: 110 }}>
      <div
        className="stamp flex h-full w-full items-center justify-center"
        style={{ backgroundColor: 'rgba(185, 165, 119, 0.35)', filter: 'none' }}
      >
        <span className="font-hand text-[2rem] leading-none text-umber/60">?</span>
      </div>
    </div>
  )
}

/**
 * The atlas: every place and keepsake the drawings can be made after, as a sheet of stamps. A slot
 * fills in once a verse has been drawn after it.
 */
export default function PlacesAtlas({ counts }) {
  const found = PLACES.filter((p) => counts.has(p.key)).length

  return (
    <section aria-labelledby="atlas-title" className="mx-auto max-w-[900px]">
      <div className="text-center">
        <p className="font-sans text-[10px] tracking-[0.3em] text-umber uppercase">Atlas of places</p>
        <h2 id="atlas-title" className="font-title mt-2 text-[clamp(1.6rem,4.5vw,2.4rem)] leading-none tracking-[0.05em] text-graphite">
          {found} of {PLACES.length} found
        </h2>
        <p className="font-hand mt-2 text-[1.45rem] leading-tight text-umber">
          Each verse is drawn after one of these. The rest are waiting.
        </p>
      </div>

      <ul className="mt-8 grid grid-cols-2 justify-items-center gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-5">
        {PLACES.map((place, i) => {
          const n = counts.get(place.key) ?? 0
          const ink = TONES[TONE_NAMES[i % TONE_NAMES.length]]
          return (
            <motion.li
              key={place.key}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -6% 0px' }}
              transition={{ duration: 0.6, delay: (i % 5) * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="flex w-[110px] flex-col items-center text-center"
            >
              {n > 0 ? (
                <Stamp
                  place={place}
                  w={90}
                  h={110}
                  tone={ink}
                  label={place.keepsake ? 'keepsake' : 'visited'}
                  style={{ transform: `rotate(${((i * 37) % 9) - 4}deg)` }}
                />
              ) : (
                <EmptySlot />
              )}
              <p className="font-title mt-2 text-[0.82rem] leading-tight tracking-[0.06em] text-graphite">
                {n > 0 ? place.name : 'Not yet found'}
              </p>
              <p className="font-sans mt-0.5 text-[9px] tracking-[0.18em] text-umber uppercase">
                {n > 0 ? (n === 1 ? '1 verse' : n + ' verses') : place.keepsake ? 'a keepsake' : 'a place'}
              </p>
            </motion.li>
          )
        })}
      </ul>
    </section>
  )
}
