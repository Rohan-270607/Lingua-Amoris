/**
 * How far a pressed flower has dried: 0 the day it goes in, nearly half after three months, most of
 * the way after a year, and never quite all the way.
 */
const DAY = 864e5
export const fade = (since, now) => 1 - Math.exp(-Math.max(0, now - since) / DAY / 150)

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

/** What a flower of that age looks like, in words. */
export const condition = (age) => (age < 0.06 ? 'still fresh' : age < 0.3 ? 'beginning to dry' : age < 0.65 ? 'drying' : age < 0.93 ? 'dried' : 'dry as paper')

/** The times the book can be looked at, in days from now. */
export const TIMES = [[0, 'Today'], [182, 'In six months'], [365, 'In a year'], [1096, 'In three years']]
export const later = (days) => days * DAY
