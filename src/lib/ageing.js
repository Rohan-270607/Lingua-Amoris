/**
 * How far a pressed flower has faded: 0 the day it goes in, about a third after three months, most
 * of the way after a year, and never quite all the way.
 */
const DAY = 864e5
export const fade = (since, now) => 1 - Math.exp(-Math.max(0, now - since) / DAY / 240)

export function howLong(since, now) {
  const start = (t) => new Date(t).setHours(0, 0, 0, 0)
  const days = Math.round((start(now) - start(since)) / DAY)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  const say = (n, one) => `${n} ${one}${n === 1 ? '' : 's'} ago`
  if (days < 14) return say(days, 'day')
  if (days < 60) return say(Math.floor(days / 7), 'week')
  if (days < 365) return say(Math.floor(days / 30.44), 'month')
  return say(Math.floor(days / 365.25) || 1, 'year')
}
