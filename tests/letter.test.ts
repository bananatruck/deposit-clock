import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { EMPTY_LETTER, buildLetter } from '../src/core/letter.ts'
import { EMPTY_INPUTS } from '../src/core/plan.ts'
import { SAMPLE_INPUTS, SAMPLE_LETTER } from '../src/core/sample.ts'

const FILE = readFileSync(join(import.meta.dirname, '..', 'law', 'civ-1950.5.txt'), 'utf8')

function quotesIn(letter: string): string[] {
  return [...letter.matchAll(/^"(.+)"$/gm)].map((m) => m[1]!)
}

describe('the request letter template', () => {
  it('fills the sample details and dates', () => {
    const letter = buildLetter(SAMPLE_INPUTS, SAMPLE_LETTER, '2027-05-03')
    expect(letter).toContain('My tenancy ends on May 31, 2027, and I plan to move out on May 29, 2027.')
    expect(letter).toContain('I would like the inspection on May 20, 2027 at 10:00 am')
    expect(letter).toContain('on or after May 17, 2027')
    expect(letter).toContain('Civil Code section 1950.5(f)(1) reads:')
    expect(letter).toContain('Re: Request for documentation of deductions from my security deposit')
    expect(letter).toContain('on June 14, 2027')
  })

  it('quotes only whole sentences of the bundled text', () => {
    const letter = buildLetter(SAMPLE_INPUTS, SAMPLE_LETTER, '2027-05-03')
    const quotes = quotesIn(letter)
    expect(quotes.length).toBe(4)
    for (const q of quotes) expect(FILE).toContain(q)
  })

  it('leaves visible placeholders for anything blank and adds no documentation request unless asked', () => {
    const letter = buildLetter(EMPTY_INPUTS, EMPTY_LETTER, '')
    for (const placeholder of ['[Your name]', '[Date]', '[Landlord address]', '[lease end date]', '[two weeks before your lease ends]']) {
      expect(letter).toContain(placeholder)
    }
    expect(letter).not.toContain('documentation')
    expect(quotesIn(letter).length).toBe(2)
  })

  it('uses the planner’s 10:00 am for a blank inspection time, and a placeholder only for a time that is not one', () => {
    const blank = buildLetter({ ...EMPTY_INPUTS, inspectionDate: '2027-06-01', inspectionTime: '  ' }, EMPTY_LETTER, '')
    expect(blank).toContain('I would like the inspection on June 1, 2027 at 10:00 am')
    const bad = buildLetter({ ...EMPTY_INPUTS, inspectionDate: '2027-06-01', inspectionTime: '25:00' }, EMPTY_LETTER, '')
    expect(bad).toContain('June 1, 2027 at [time]')
  })
  it('does not compute dates from inputs outside the years 2000 to 2099', () => {
    const letter = buildLetter({ ...EMPTY_INPUTS, leaseEnd: '1900-01-01', moveOut: '2200-12-31', inspectionDate: '1900-01-01' }, EMPTY_LETTER, '')
    expect(letter).toContain('[two weeks before your lease ends]')
    expect(letter).toContain('My tenancy ends on [lease end date], and I plan to move out on [move-out date].')
  })
  it('does not propose a time that clocks skip that night in California', () => {
    const skipped = buildLetter({ ...EMPTY_INPUTS, inspectionDate: '2027-03-14', inspectionTime: '02:30' }, EMPTY_LETTER, '')
    expect(skipped).toContain('I would like the inspection on March 14, 2027 at [time]')
    expect(skipped).not.toContain('2:30 am')
    const valid = buildLetter({ ...EMPTY_INPUTS, inspectionDate: '2027-03-14', inspectionTime: '03:30' }, EMPTY_LETTER, '')
    expect(valid).toContain('March 14, 2027 at 3:30 am')
  })
})
