// Calendar dates without times or time zones.
// A date is an ISO string "YYYY-MM-DD"; arithmetic goes through a day number so that month ends,
// leap years and year ends are handled by one formula, not by special cases.

export type IsoDate = string

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/

export interface Civil {
  y: number
  m: number
  d: number
}

export function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
}

export function daysInMonth(y: number, m: number): number {
  if (m === 2) return isLeapYear(y) ? 29 : 28
  return [4, 6, 9, 11].includes(m) ? 30 : 31
}

/** Parses "YYYY-MM-DD"; returns null for anything that is not a real calendar date. */
export function parseIso(value: string): Civil | null {
  const match = ISO.exec(value.trim())
  if (!match) return null
  const y = Number(match[1])
  const m = Number(match[2])
  const d = Number(match[3])
  if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null
  return { y, m, d }
}

export function isIsoDate(value: string): boolean {
  return parseIso(value) !== null
}

function pad(n: number, width = 2): string {
  return String(n).padStart(width, '0')
}

export function toIso(c: Civil): IsoDate {
  return `${pad(c.y, 4)}-${pad(c.m)}-${pad(c.d)}`
}

// Day number counted from 1970-01-01 (day 0), proleptic Gregorian calendar.
export function dayNumber(c: Civil): number {
  const y = c.m <= 2 ? c.y - 1 : c.y
  const era = Math.floor(y / 400)
  const yoe = y - era * 400
  const mp = (c.m + 9) % 12
  const doy = Math.floor((153 * mp + 2) / 5) + c.d - 1
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy
  return era * 146097 + doe - 719468
}

export function fromDayNumber(n: number): Civil {
  const z = n + 719468
  const era = Math.floor(z / 146097)
  const doe = z - era * 146097
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365)
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100))
  const mp = Math.floor((5 * doy + 2) / 153)
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1
  const m = mp < 10 ? mp + 3 : mp - 9
  const y = yoe + era * 400 + (m <= 2 ? 1 : 0)
  return { y, m, d }
}

function mustParse(value: IsoDate): Civil {
  const c = parseIso(value)
  if (!c) throw new RangeError(`not a calendar date: ${JSON.stringify(value)}`)
  return c
}

/** Adds whole calendar days (negative to go back). */
export function addDays(value: IsoDate, days: number): IsoDate {
  if (!Number.isInteger(days)) throw new RangeError(`days must be a whole number, got ${days}`)
  return toIso(fromDayNumber(dayNumber(mustParse(value)) + days))
}

/** Calendar days from a to b: positive when b is later. */
export function daysBetween(a: IsoDate, b: IsoDate): number {
  return dayNumber(mustParse(b)) - dayNumber(mustParse(a))
}

export function compareIso(a: IsoDate, b: IsoDate): number {
  return Math.sign(daysBetween(b, a))
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

export function weekday(value: IsoDate): (typeof WEEKDAYS)[number] {
  // 1970-01-01 was a Thursday (index 4).
  const n = dayNumber(mustParse(value))
  return WEEKDAYS[(((n + 4) % 7) + 7) % 7]!
}

/** "Saturday, June 19, 2027" */
export function formatLong(value: IsoDate): string {
  const c = mustParse(value)
  return `${weekday(value)}, ${MONTHS[c.m - 1]} ${c.d}, ${c.y}`
}

/** "June 19, 2027" */
export function formatDate(value: IsoDate): string {
  const c = mustParse(value)
  return `${MONTHS[c.m - 1]} ${c.d}, ${c.y}`
}

/** "Jun" and "19" for a calendar tile. */
export function tileParts(value: IsoDate): { month: string; day: string; weekday: string; year: string } {
  const c = mustParse(value)
  return { month: MONTHS[c.m - 1]!.slice(0, 3), day: String(c.d), weekday: weekday(value).slice(0, 3), year: String(c.y) }
}

/** Today's date where the browser is, as an ISO date. */
export function localToday(now: Date = new Date()): IsoDate {
  return toIso({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() })
}
