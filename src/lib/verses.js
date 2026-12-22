import { isRTL } from './languages'
import { ROSES } from './roses'

export const dirOf = (quote) => (isRTL(quote.language) ? 'rtl' : 'ltr')
/** How long a verse is, so short lines can be set large and long ones quieter. */
export const sizeOf = (quote) => (quote.text.length < 46 ? 's' : quote.text.length < 100 ? 'm' : 'l')
export const shortDate = (ts) => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
/** Which rose a verse was given, from its number in the archive. */
export const roseOf = (numbers, id) => (numbers.get(id) ?? 0) % ROSES.length

const CODES = {
  English: 'en', French: 'fr', Spanish: 'es', Italian: 'it', Portuguese: 'pt', German: 'de', Dutch: 'nl', Hindi: 'hi',
  Urdu: 'ur', Bengali: 'bn', Tamil: 'ta', Telugu: 'te', Malayalam: 'ml', Marathi: 'mr', Punjabi: 'pa', Arabic: 'ar',
  Persian: 'fa', Turkish: 'tr', Greek: 'el', Latin: 'la', Russian: 'ru', Polish: 'pl', Swedish: 'sv', Japanese: 'ja',
  Korean: 'ko', Mandarin: 'zh', Vietnamese: 'vi', Thai: 'th', Hebrew: 'he', Irish: 'ga', Welsh: 'cy', Swahili: 'sw',
}
export const langCode = (name) => CODES[name]
