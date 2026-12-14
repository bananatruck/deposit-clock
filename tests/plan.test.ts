import { describe, expect, it } from 'vitest'
import { EMPTY_INPUTS, buildPlan, parseDollars, relative, type Inputs, type ItemId, type PlanItem } from '../src/core/plan.ts'
import { SAMPLE_INPUTS } from '../src/core/sample.ts'
import { QUOTES } from '../src/law/quotes.ts'

function item(inputs: Partial<Inputs>, id: ItemId): PlanItem | undefined {
  return buildPlan({ ...EMPTY_INPUTS, ...inputs }).items.find((i) => i.id === id)
}

describe('the story: Ana moves out on May 29, 2027, lease ending May 31', () => {
  const plan = buildPlan(SAMPLE_INPUTS)
  const byId = Object.fromEntries(plan.items.map((i) => [i.id, i]))

  it('computes every date of her month', () => {
    expect(byId.windowOpens!.date).toBe('2027-05-17')
    expect(byId.noticeBy!).toMatchObject({ date: '2027-05-18', time: '10:00' })
    expect(byId.inspection!).toMatchObject({ date: '2027-05-20', time: '10:00' })
    expect(byId.fixPeriod!).toMatchObject({ date: '2027-05-20', until: '2027-05-31' })
    expect(byId.moveOut!.date).toBe('2027-05-29')
    expect(byId.depositDue!.date).toBe('2027-06-19')
    expect(byId.requestBy!.date).toBe('2027-06-28')
    expect(byId.documentsDue!.date).toBe('2027-06-30')
    expect(plan.deductions).toEqual({ kind: 'atOrUnder', amount: 120 })
    expect(plan.problems).toEqual({})
  })

  it('lists them in date order, with the undated first step first', () => {
    expect(plan.items.map((i) => i.id)).toEqual([
      'ask', 'windowOpens', 'noticeBy', 'inspection', 'fixPeriod', 'moveOut', 'depositDue', 'requestBy', 'documentsDue',
    ])
  })

  it('ties each computed date to the sentence that sets its number', () => {
    expect(byId.windowOpens!.quotes[0]).toBe('inspectionWindow')
    expect(byId.noticeBy!.quotes[0]).toBe('inspectionNotice')
    expect(byId.depositDue!.quotes[0]).toBe('returnDeadline')
    expect(byId.requestBy!.quotes[0]).toBe('documentsRequest')
    expect(byId.documentsDue!.quotes[0]).toBe('documentsDue')
    expect(QUOTES.inspectionWindow.sentence).toContain('two weeks before')
    expect(QUOTES.inspectionNotice.sentence).toContain('48 hours’')
    expect(QUOTES.returnDeadline.sentence).toContain('21 calendar days after the tenant has vacated')
    expect(QUOTES.documentsRequest.sentence).toContain('within 14 calendar days after receiving the itemized statement')
    expect(QUOTES.documentsDue.sentence).toContain('within 14 calendar days after receiving the request')
  })

  it('cites (f)(1), (h)(1), (h)(5) and (h)(4)(A) as the brief requires', () => {
    expect(QUOTES.inspectionWindow.cite).toBe('(f)(1)')
    expect(QUOTES.inspectionNotice.cite).toBe('(f)(1)')
    expect(QUOTES.returnDeadline.cite).toBe('(h)(1)')
    expect(QUOTES.documentsRequest.cite).toBe('(h)(5)')
    expect(QUOTES.documentsDue.cite).toBe('(h)(5)')
    expect(QUOTES.smallDeductions.cite).toBe('(h)(4)(A)')
  })

  it('every item has a summary and at least one quote, and every computed date says how it was counted', () => {
    for (const i of plan.items) {
      expect(i.summary.length).toBeGreaterThan(20)
      expect(i.quotes.length).toBeGreaterThan(0)
      if (i.who !== 'entry' && i.date) expect(i.how).toBeTruthy()
    }
  })
})

describe('the 21 days in (h)(1)', () => {
  const due = (moveOut: string) => item({ moveOut }, 'depositDue')?.date
  it('crosses month ends, February and year ends', () => {
    expect(due('2027-01-31')).toBe('2027-02-21')
    expect(due('2027-02-10')).toBe('2027-03-03')
    expect(due('2028-02-10')).toBe('2028-03-02')
    expect(due('2028-02-29')).toBe('2028-03-21')
    expect(due('2027-05-31')).toBe('2027-06-21')
    expect(due('2027-12-20')).toBe('2028-01-10')
    expect(due('2027-06-30')).toBe('2027-07-21')
  })
  it('counts weekends like any other day', () => {
    expect(due('2027-05-29')).toBe('2027-06-19')
  })
  it('waits for a move-out date', () => {
    expect(item({}, 'depositDue')).toMatchObject({ date: null, waitingFor: 'Add the day you move out.' })
  })
})

describe('the two weeks in (f)(1)', () => {
  const opens = (leaseEnd: string) => item({ leaseEnd }, 'windowOpens')?.date
  it('goes back 14 calendar days across month ends and leap days', () => {
    expect(opens('2027-05-31')).toBe('2027-05-17')
    expect(opens('2027-06-01')).toBe('2027-05-18')
    expect(opens('2027-03-05')).toBe('2027-02-19')
    expect(opens('2028-03-05')).toBe('2028-02-20')
    expect(opens('2028-03-14')).toBe('2028-02-29')
    expect(opens('2028-01-03')).toBe('2027-12-20')
  })
  it('flags an inspection date before the window and after the lease end', () => {
    const early = item({ leaseEnd: '2027-05-31', inspectionDate: '2027-05-16' }, 'inspection')
    expect(early?.notes[0]).toMatchObject({ tone: 'warn', quotes: ['inspectionWindow'] })
    expect(item({ leaseEnd: '2027-05-31', inspectionDate: '2027-05-17' }, 'inspection')?.notes).toEqual([])
    const late = item({ leaseEnd: '2027-05-31', inspectionDate: '2027-06-01' }, 'inspection')
    expect(late?.notes[0]).toMatchObject({ tone: 'warn', quotes: ['fixPeriod'] })
    expect(item({ leaseEnd: '2027-05-31', inspectionDate: '2027-06-01' }, 'fixPeriod')).toBeUndefined()
  })
})

describe('the 48 hours in (f)(1)', () => {
  it('defaults to 10:00 am when no time is given', () => {
    expect(item({ inspectionDate: '2027-06-01' }, 'noticeBy')).toMatchObject({ date: '2027-05-30', time: '10:00' })
  })
  it('follows the clock change', () => {
    expect(item({ inspectionDate: '2027-03-15', inspectionTime: '10:00' }, 'noticeBy')).toMatchObject({ date: '2027-03-13', time: '09:00' })
  })
  it('explains a time that does not exist instead of computing one', () => {
    const skipped = item({ inspectionDate: '2027-03-14', inspectionTime: '02:30' }, 'noticeBy')
    expect(skipped?.date).toBeNull()
    expect(skipped?.notes[0]?.text).toContain('clocks skip that hour')
  })
  it('reports a time that is not a time', () => {
    const plan = buildPlan({ ...EMPTY_INPUTS, inspectionDate: '2027-05-20', inspectionTime: '25:00' })
    expect(plan.problems.inspectionTime).toBeTruthy()
    expect(plan.items.find((i) => i.id === 'noticeBy')).toBeUndefined()
  })
})

describe('the 14 days in (h)(5)', () => {
  it('gives the renter 14 days from receiving the statement', () => {
    expect(item({ statementReceived: '2027-06-14' }, 'requestBy')?.date).toBe('2027-06-28')
    expect(item({ statementReceived: '2027-06-20' }, 'requestBy')?.date).toBe('2027-07-04')
    expect(item({ statementReceived: '2028-02-20' }, 'requestBy')?.date).toBe('2028-03-05')
    expect(item({ statementReceived: '2027-12-25' }, 'requestBy')?.date).toBe('2028-01-08')
  })
  it('gives the landlord 14 days from receiving the request', () => {
    expect(item({ requestReceived: '2027-06-16' }, 'documentsDue')?.date).toBe('2027-06-30')
    expect(item({ requestReceived: '2027-02-20' }, 'documentsDue')?.date).toBe('2027-03-06')
    expect(item({ requestReceived: '2028-02-20' }, 'documentsDue')?.date).toBe('2028-03-05')
  })
  it('notes a request dated before the statement, and one received after the window, without judging it', () => {
    expect(item({ statementReceived: '2027-06-14', requestReceived: '2027-06-10' }, 'documentsDue')?.notes[0]?.tone).toBe('warn')
    const after = item({ statementReceived: '2027-06-14', requestReceived: '2027-06-29' }, 'documentsDue')?.notes[0]
    expect(after).toMatchObject({ tone: 'info' })
    expect(after?.text).toContain('does not decide')
  })
})

describe('the $125 in (h)(4)(A)', () => {
  const rule = (deductions: string) => buildPlan({ ...EMPTY_INPUTS, deductions }).deductions
  it('treats $125 or less as "do not exceed" and anything above as over', () => {
    expect(rule('125')).toEqual({ kind: 'atOrUnder', amount: 125 })
    expect(rule('$125.00')).toEqual({ kind: 'atOrUnder', amount: 125 })
    expect(rule('125.01')).toEqual({ kind: 'over', amount: 125.01 })
    expect(rule('1,250')).toEqual({ kind: 'over', amount: 1250 })
    expect(rule('')).toEqual({ kind: 'none' })
    expect(rule('about 100')).toMatchObject({ kind: 'invalid' })
  })
  it('parses dollars strictly', () => {
    expect(['0', '12.5', '12.50', '$3', '1,000'].map(parseDollars)).toEqual([0, 12.5, 12.5, 3, 1000])
    expect(['-1', '1.234', 'abc', '1e3'].map(parseDollars)).toEqual([null, null, null, null])
  })
})

describe('inputs that are not dates', () => {
  it('are reported per field and not used', () => {
    const plan = buildPlan({ ...EMPTY_INPUTS, moveOut: '2027-02-30', leaseEnd: 'soon' })
    expect(Object.keys(plan.problems).sort()).toEqual(['leaseEnd', 'moveOut'])
    expect(plan.items.find((i) => i.id === 'depositDue')?.date).toBeNull()
  })
})

describe('relative days', () => {
  it('counts calendar days from today', () => {
    expect(relative('2027-06-19', '2027-06-19')).toBe('today')
    expect(relative('2027-06-20', '2027-06-19')).toBe('tomorrow')
    expect(relative('2027-06-18', '2027-06-19')).toBe('yesterday')
    expect(relative('2027-06-19', '2026-12-14')).toBe('in 187 days')
    expect(relative('2027-06-01', '2027-06-19')).toBe('18 days ago')
  })
})

describe('dollar amounts with commas', () => {
  it('accepts thousands grouped in threes and rejects other commas', () => {
    expect(['1,250', '12,500.50', '1,000,000'].map(parseDollars)).toEqual([1250, 12500.5, 1000000])
    expect(['12,50', '1,25', ',125', '125,', '1,2500', '12,345,6'].map(parseDollars)).toEqual([null, null, null, null, null, null])
  })
})

describe('dates far from today', () => {
  it('are reported as a field problem instead of computed', () => {
    const plan = buildPlan({ ...EMPTY_INPUTS, leaseEnd: '1900-01-01', moveOut: '2200-12-31', statementReceived: '1999-12-31' })
    expect(plan.problems.leaseEnd).toBe('Enter a date in the years 2000 to 2099.')
    expect(plan.problems.moveOut).toBe('Enter a date in the years 2000 to 2099.')
    expect(plan.problems.statementReceived).toBe('Enter a date in the years 2000 to 2099.')
    expect(plan.items.find((i) => i.id === 'windowOpens')?.date).toBeNull()
    expect(plan.items.find((i) => i.id === 'depositDue')?.date).toBeNull()
  })
  it('keep working at the ends of the range', () => {
    expect(item({ leaseEnd: '2000-01-01' }, 'windowOpens')?.date).toBe('1999-12-18')
    expect(item({ moveOut: '2099-12-31' }, 'depositDue')?.date).toBe('2100-01-21')
  })
})
