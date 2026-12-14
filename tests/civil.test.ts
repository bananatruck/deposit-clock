import { describe, expect, it } from 'vitest'
import {
  addDays, daysBetween, dayNumber, formatLong, fromDayNumber, isIsoDate, isLeapYear, parseIso, toIso, weekday,
} from '../src/core/civil.ts'

describe('calendar date arithmetic', () => {
  it('round-trips every day from 1999 to 2031 through the day number', () => {
    let n = dayNumber({ y: 1999, m: 1, d: 1 })
    const end = dayNumber({ y: 2031, m: 12, d: 31 })
    let previous = '1998-12-31'
    for (; n <= end; n++) {
      const iso = toIso(fromDayNumber(n))
      expect(parseIso(iso)).not.toBeNull()
      expect(dayNumber(parseIso(iso)!)).toBe(n)
      expect(iso > previous).toBe(true)
      previous = iso
    }
  })

  it('agrees with the JavaScript UTC calendar on day numbers', () => {
    for (const iso of ['1970-01-01', '2000-02-29', '2027-05-29', '2028-12-31']) {
      expect(dayNumber(parseIso(iso)!)).toBe(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8)) / 86_400_000)
    }
  })

  it('rejects dates that do not exist', () => {
    for (const bad of ['2027-02-29', '2027-04-31', '2027-13-01', '2027-00-10', '2027-6-1', '', 'June 1']) {
      expect(isIsoDate(bad)).toBe(false)
    }
    expect(isIsoDate('2028-02-29')).toBe(true)
  })

  it('knows the leap years around the story', () => {
    expect([2026, 2027, 2028, 2100, 2000].map(isLeapYear)).toEqual([false, false, true, false, true])
  })

  it('crosses month ends, year ends and February in both directions', () => {
    expect(addDays('2027-01-31', 21)).toBe('2027-02-21')
    expect(addDays('2027-02-10', 21)).toBe('2027-03-03')
    expect(addDays('2028-02-10', 21)).toBe('2028-03-02')
    expect(addDays('2027-12-20', 21)).toBe('2028-01-10')
    expect(addDays('2027-03-05', -14)).toBe('2027-02-19')
    expect(addDays('2028-03-05', -14)).toBe('2028-02-20')
    expect(addDays('2028-01-03', -14)).toBe('2027-12-20')
    expect(daysBetween('2027-05-29', '2027-06-19')).toBe(21)
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2)
  })

  it('names weekdays', () => {
    expect(weekday('1970-01-01')).toBe('Thursday')
    expect(weekday('2027-05-29')).toBe('Saturday')
    expect(formatLong('2027-06-19')).toBe('Saturday, June 19, 2027')
  })
})
