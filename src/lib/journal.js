import { placeForId } from './places'

// Words a note can be filed under, like the weather in a diary's margin.
export const MOODS = ['tender', 'wistful', 'giddy', 'quiet', 'homesick', 'grateful']

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const monthName = (d) => MONTH_NAMES[d.getMonth()]
export const weekday = (d) => WEEKDAYS[d.getDay()]

/** The time of day, said the way a diary would say it. */
export function timeOfDay(d) {
  const h = d.getHours()
  if (h < 5) return 'in the small hours'
  if (h < 12) return 'in the morning'
  if (h < 17) return 'in the afternoon'
  if (h < 21) return 'in the evening'
  return 'at night'
}

/**
 * Lay the verses out as journal pages: grouped by month, each entry marked when it was the first
 * of its language or the first at its place. `quotes` may arrive in any order.
 */
export function buildPages(quotes, newestFirst = true) {
  const oldestFirst = [...quotes].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))

  const seenTongues = new Set()
  const seenPlaces = new Set()
  const entries = oldestFirst.map((quote) => {
    const place = placeForId(quote.id)
    const newTongue = !seenTongues.has(quote.language)
    const newPlace = !seenPlaces.has(place.key)
    seenTongues.add(quote.language)
    seenPlaces.add(place.key)
    return { quote, place, newTongue, newPlace }
  })

  if (newestFirst) entries.reverse()

  const months = []
  for (const entry of entries) {
    const d = new Date(entry.quote.createdAt ?? 0)
    const key = d.getFullYear() + '-' + d.getMonth()
    let month = months[months.length - 1]
    if (!month || month.key !== key) {
      month = { key, title: monthName(d) + ' ' + d.getFullYear(), entries: [] }
      months.push(month)
    }
    month.entries.push(entry)
  }
  return months
}

/** How many times each place has been used. */
export function placeCounts(quotes) {
  const counts = new Map()
  for (const q of quotes) {
    const key = placeForId(q.id).key
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

const pad = (text, length) => (text + '<'.repeat(length)).slice(0, length)

/** The two machine-readable lines at the foot of a passport's data page. */
export function machineLines({ keeper, count, tongues, places, first }) {
  const name = (keeper || 'KEEPER').toUpperCase().replace(/[^A-Z]+/g, '<').replace(/^<|<$/g, '') || 'KEEPER'
  const d = first ? new Date(first) : null
  const yymmdd = d
    ? String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0')
    : '000000'
  return [
    pad('P<LAMORIS<<' + name + '<<', 44),
    pad(
      'J' + String(count).padStart(4, '0') + '<' + yymmdd + '<' + String(tongues).padStart(2, '0') + String(places).padStart(2, '0'),
      44,
    ),
  ]
}
