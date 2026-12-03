import { useId } from 'react'

/**
 * A postmark for a letter: the place it was drawn after, inked around a double ring, and the month
 * the verse was kept in the middle. Slightly crooked and slightly faded, as postmarks are.
 */
export default function Postmark({ place, date, className = '' }) {
  const id = useId().replace(/:/g, '')
  const when = date ? new Date(date) : null
  const month = when && !Number.isNaN(when.getTime())
    ? when.toLocaleString('en-GB', { month: 'short' }).slice(0, 3).toUpperCase()
    : ''
  const year = when && !Number.isNaN(when.getTime()) ? when.getFullYear() : ''

  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className} style={{ overflow: 'visible' }}>
      <defs>
        <path id={'ring-' + id} d="M60 60 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0" />
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx="60" cy="60" r="54" strokeWidth="2" />
        <circle cx="60" cy="60" r="31" strokeWidth="1.2" />
      </g>
      <text fill="currentColor" fontFamily="Inter Tight, sans-serif" fontSize="8.5" letterSpacing="1.8">
        <textPath href={'#ring-' + id} startOffset="0">
          {(place.name + ' · ' + place.coord).toUpperCase()}
        </textPath>
      </text>
      <text x="60" y="58" textAnchor="middle" fill="currentColor" fontFamily="IM Fell English SC, serif" fontSize="15">
        {month}
      </text>
      <text x="60" y="74" textAnchor="middle" fill="currentColor" fontFamily="Inter Tight, sans-serif" fontSize="10" letterSpacing="1.5">
        {year}
      </text>
      {/* the cancellation lines running off the stamp */}
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.8">
        <path d="M118 44 q 22 -6 44 0 t 44 0" />
        <path d="M118 56 q 22 -6 44 0 t 44 0" />
        <path d="M118 68 q 22 -6 44 0 t 44 0" />
      </g>
    </svg>
  )
}
