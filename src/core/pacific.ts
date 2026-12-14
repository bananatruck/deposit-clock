// Wall-clock times in California (America/Los_Angeles), for the 48 hours' notice in (f)(1).
// "48 hours" is elapsed time, so across a daylight saving change it is not "two days, same clock time":
// 48 hours before 10:00 am on Monday March 15, 2027 is 9:00 am on Saturday March 13.

import { parseIso, type IsoDate } from './civil.ts'

export const ZONE = 'America/Los_Angeles'

export interface WallTime {
  date: IsoDate
  /** "HH:MM", 24-hour clock. */
  time: string
}

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/

export function isTime(value: string): boolean {
  return TIME.test(value)
}

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

/** The California wall time at an instant. */
export function wallAt(instant: number): WallTime {
  const parts = Object.fromEntries(formatter.formatToParts(new Date(instant)).map((p) => [p.type, p.value]))
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` }
}

function asUtc(wall: WallTime): number {
  const c = parseIso(wall.date)
  const t = TIME.exec(wall.time)
  if (!c || !t) throw new RangeError(`not a date and time: ${wall.date} ${wall.time}`)
  return Date.UTC(c.y, c.m - 1, c.d, Number(t[1]), Number(t[2]))
}

export type Resolved =
  | { kind: 'ok'; instant: number }
  | { kind: 'ambiguous'; instant: number; later: number }
  | { kind: 'missing' }

/**
 * The instant at which California clocks show `wall`. When clocks go back, an hour happens twice
 * ("ambiguous": the earlier instant is used and both are returned); when clocks go forward, an hour
 * never happens ("missing").
 */
export function resolveWall(wall: WallTime): Resolved {
  const naive = asUtc(wall)
  const found: number[] = []
  // California is UTC-8 or UTC-7; try both offsets and keep those that read back as the same wall time.
  for (const hours of [8, 7]) {
    const instant = naive + hours * 3_600_000
    const back = wallAt(instant)
    if (back.date === wall.date && back.time === wall.time) found.push(instant)
  }
  found.sort((a, b) => a - b)
  if (found.length === 0) return { kind: 'missing' }
  if (found.length === 1) return { kind: 'ok', instant: found[0]! }
  return { kind: 'ambiguous', instant: found[0]!, later: found[1]! }
}

export type HoursBefore =
  | { kind: 'ok'; wall: WallTime; ambiguous: boolean }
  | { kind: 'missing' }

/** The California wall time `hours` elapsed hours before `wall`. */
export function hoursBefore(wall: WallTime, hours: number): HoursBefore {
  const resolved = resolveWall(wall)
  if (resolved.kind === 'missing') return { kind: 'missing' }
  return { kind: 'ok', wall: wallAt(resolved.instant - hours * 3_600_000), ambiguous: resolved.kind === 'ambiguous' }
}

/** "10:00 am" */
export function formatTime(time: string): string {
  const t = TIME.exec(time)
  if (!t) return time
  const h = Number(t[1])
  const suffix = h < 12 ? 'am' : 'pm'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${t[2]} ${suffix}`
}
