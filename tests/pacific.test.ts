import { describe, expect, it } from 'vitest'
import { formatTime, hoursBefore, isTime, resolveWall } from '../src/core/pacific.ts'

describe('48 hours before a time in California', () => {
  it('is the same clock time two days earlier when no clock change is in between', () => {
    expect(hoursBefore({ date: '2027-05-20', time: '10:00' }, 48)).toEqual({ kind: 'ok', wall: { date: '2027-05-18', time: '10:00' }, ambiguous: false })
    expect(hoursBefore({ date: '2027-03-01', time: '09:00' }, 48)).toMatchObject({ wall: { date: '2027-02-27', time: '09:00' } })
    expect(hoursBefore({ date: '2028-03-01', time: '09:00' }, 48)).toMatchObject({ wall: { date: '2028-02-28', time: '09:00' } })
    expect(hoursBefore({ date: '2028-01-01', time: '00:30' }, 48)).toMatchObject({ wall: { date: '2027-12-30', time: '00:30' } })
  })

  it('is one clock hour earlier across the March change to daylight time (March 14, 2027)', () => {
    expect(hoursBefore({ date: '2027-03-15', time: '10:00' }, 48)).toMatchObject({ wall: { date: '2027-03-13', time: '09:00' } })
  })

  it('is one clock hour later across the November change back (November 7, 2027)', () => {
    expect(hoursBefore({ date: '2027-11-08', time: '10:00' }, 48)).toMatchObject({ wall: { date: '2027-11-06', time: '11:00' } })
  })

  it('reports a time that clocks skip, and picks the first of a time that happens twice', () => {
    expect(resolveWall({ date: '2027-03-14', time: '02:30' })).toEqual({ kind: 'missing' })
    expect(hoursBefore({ date: '2027-03-14', time: '02:30' }, 48)).toEqual({ kind: 'missing' })
    const twice = resolveWall({ date: '2027-11-07', time: '01:30' })
    expect(twice.kind).toBe('ambiguous')
    if (twice.kind === 'ambiguous') expect(twice.later - twice.instant).toBe(3_600_000)
    expect(hoursBefore({ date: '2027-11-07', time: '01:30' }, 48)).toMatchObject({ ambiguous: true, wall: { date: '2027-11-05', time: '01:30' } })
  })

  it('formats and validates clock times', () => {
    expect(['00:00', '10:00', '12:05', '23:59'].map(formatTime)).toEqual(['12:00 am', '10:00 am', '12:05 pm', '11:59 pm'])
    expect(['24:00', '9:00', '10:60', ''].some(isTime)).toBe(false)
  })
})
