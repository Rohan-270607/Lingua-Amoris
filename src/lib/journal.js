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

/** The verses by month as they were added; the first in each language is marked. */
export function byMonth(quotes, newestFirst = true) {
  const seen = new Set()
  const entries = [...quotes]
    .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
    .map((quote) => {
      const first = !seen.has(quote.language)
      seen.add(quote.language)
      return { quote, first }
    })
  if (newestFirst) entries.reverse()
  const months = []
  entries.forEach((entry) => {
    const d = new Date(entry.quote.createdAt ?? 0)
    const title = monthName(d) + ' ' + d.getFullYear()
    if (months.at(-1)?.title !== title) months.push({ title, entries: [] })
    months.at(-1).entries.push(entry)
  })
  return months
}

export const JOURNAL_KEY = 'lingua-amoris.journal.v1'
/** The name on the journal, for signing a postcard without opening the book. */
export function readKeeper() {
  try {
    return JSON.parse(window.localStorage.getItem(JOURNAL_KEY))?.keeper ?? ''
  } catch {
    return ''
  }
}
