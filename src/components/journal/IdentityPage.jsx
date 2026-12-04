import { motion } from 'framer-motion'
import Sketch from '../Sketch'
import { machineLines } from '../../lib/journal'
import { placeForId } from '../../lib/places'

const dateLine = (ts) =>
  ts ? new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

function Field({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="font-sans text-[9px] tracking-[0.26em] text-umber uppercase">{label}</dt>
      <dd className="font-hand mt-0.5 text-[1.25rem] leading-tight text-graphite sm:text-[1.45rem]">{children}</dd>
    </div>
  )
}

/**
 * The data page of the passport: a portrait (the place of the latest entry), who the journal was
 * issued to, how many entries, tongues and places, and the machine-readable lines at the foot.
 */
export default function IdentityPage({ quotes, tongues, places, keeper, onKeeper }) {
  const sorted = [...quotes].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
  const first = sorted[0]?.createdAt
  const latest = sorted[sorted.length - 1]
  const portrait = latest ? placeForId(latest.id) : null
  const [mrz1, mrz2] = machineLines({ keeper, count: quotes.length, tongues, places, first })

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      aria-label="The keeper's page"
      className="plate relative mx-auto max-w-[720px] overflow-hidden p-5 sm:p-7"
      style={{
        backgroundImage:
          'repeating-radial-gradient(circle at 78% 30%, rgba(94,26,40,0.06) 0 1px, transparent 1px 7px), repeating-radial-gradient(circle at 12% 80%, rgba(34,47,72,0.05) 0 1px, transparent 1px 9px)',
      }}
    >
      <p className="font-sans flex items-baseline justify-between text-[10px] tracking-[0.3em] text-burgundy uppercase">
        <span>Journal</span>
        <span>Lingua Amoris</span>
      </p>

      <div className="mt-4 flex gap-5">
        <div className="w-[104px] shrink-0 sm:w-[128px]">
          <div className="relative border border-rule bg-parch-3 p-1.5">
            {portrait ? (
              <Sketch place={portrait} aspect={0.82} shape="plate" feather="vignette" />
            ) : (
              <div className="aspect-[0.82]" />
            )}
          </div>
          <p className="font-sans mt-1.5 text-center text-[8px] tracking-[0.22em] text-umber uppercase">
            {portrait ? portrait.name : 'no portrait yet'}
          </p>
        </div>

        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-3">
          <div className="col-span-2 min-w-0">
            <dt className="font-sans text-[9px] tracking-[0.26em] text-umber uppercase">Issued to</dt>
            <dd>
              <input
                value={keeper}
                onChange={(e) => onKeeper(e.target.value)}
                placeholder="write your name"
                aria-label="Issued to"
                maxLength={40}
                className="font-hand w-full border-b border-dashed border-rule bg-transparent pb-0.5 text-[1.6rem] leading-tight text-graphite outline-none transition-colors placeholder:text-umber/50 focus:border-graphite"
              />
            </dd>
          </div>
          <Field label="First entry">{dateLine(first)}</Field>
          <Field label="Latest entry">{dateLine(latest?.createdAt)}</Field>
          <Field label="Entries">{quotes.length}</Field>
          <Field label="Tongues">{tongues}</Field>
          <Field label="Places charted">{places}</Field>
        </dl>
      </div>

      <div
        aria-hidden="true"
        className="mt-5 overflow-hidden border-t border-dashed border-rule pt-3 font-mono text-[10.5px] leading-[1.5] tracking-[0.2em] whitespace-nowrap text-graphite/70 sm:text-[12px]"
      >
        <p>{mrz1}</p>
        <p>{mrz2}</p>
      </div>
    </motion.section>
  )
}
