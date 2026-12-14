// The rules engine: from a renter's dates to a dated checklist. Every date it computes comes from one
// sentence of section 1950.5, named by its QuoteId, and carries the arithmetic used ("how").

import { addDays, compareIso, daysBetween, formatDate, isIsoDate, type IsoDate } from './civil.ts'
import { formatTime, hoursBefore, isTime } from './pacific.ts'
import type { QuoteId } from '../law/quotes.ts'

export interface Inputs {
  /** The day the renter vacates (hands back the keys). */
  moveOut: string
  /** The termination or end of lease date. */
  leaseEnd: string
  /** Optional: the inspection date and time the renter wants. */
  inspectionDate: string
  inspectionTime: string
  /** Optional: the day the renter received the itemized statement. */
  statementReceived: string
  /** Optional: the day the landlord received the renter's request for documentation. */
  requestReceived: string
  /** Optional: the deductions for repairs and cleaning on the statement, in dollars. */
  deductions: string
}

export const EMPTY_INPUTS: Inputs = {
  moveOut: '',
  leaseEnd: '',
  inspectionDate: '',
  inspectionTime: '',
  statementReceived: '',
  requestReceived: '',
  deductions: '',
}

export type ItemId =
  | 'ask'
  | 'windowOpens'
  | 'noticeBy'
  | 'inspection'
  | 'fixPeriod'
  | 'moveOut'
  | 'depositDue'
  | 'requestBy'
  | 'documentsDue'

/** Whose step it is: the renter's, the landlord's, or a date the renter entered. */
export type Who = 'you' | 'landlord' | 'entry'

export interface Note {
  tone: 'warn' | 'info'
  text: string
  quotes: QuoteId[]
}

export interface PlanItem {
  id: ItemId
  who: Who
  /** A short label for the kind of date: "Your deadline", "Landlord deadline", "Window opens". */
  tag: string
  title: string
  /** The date, or null when the item has no set date or is waiting for an input. */
  date: IsoDate | null
  /** For a period: its last day. */
  until?: IsoDate
  /** For a time of day, "HH:MM" in California time. */
  time?: string
  /** The arithmetic, in words. */
  how?: string
  /** Plain-language summary written for this app; the UI marks it as a summary, not the law. */
  summary: string
  /** The sentences of the section this item rests on, first one first. */
  quotes: QuoteId[]
  /** Shown instead of a date when an input is missing. */
  waitingFor?: string
  notes: Note[]
}

export type DeductionRule =
  | { kind: 'none' }
  | { kind: 'invalid'; text: string }
  | { kind: 'atOrUnder'; amount: number }
  | { kind: 'over'; amount: number }

export interface Plan {
  items: PlanItem[]
  deductions: DeductionRule
  /** Field name to message, for inputs that are not usable. */
  problems: Partial<Record<keyof Inputs, string>>
}

/** The inspection time used when the renter leaves the field blank. */
export const DEFAULT_INSPECTION_TIME = '10:00'

/** The inspection time to use: the default when blank, the entry when it is a time, null when it is not. */
export function inspectionTimeOf(raw: string): string | null {
  const v = raw.trim()
  if (v === '') return DEFAULT_INSPECTION_TIME
  return isTime(v) ? v : null
}

export const INSPECTION_WINDOW_DAYS = 14
export const RETURN_DAYS = 21
export const REQUEST_DAYS = 14
export const COMPLY_DAYS = 14
export const NOTICE_HOURS = 48
export const DOCUMENTS_THRESHOLD = 125

// Entered dates must fall in these years, so every date computed from them (at most 21 days either way)
// stays inside what the calendar functions accept.
export const FIRST_YEAR = 2000
export const LAST_YEAR = 2099

/** An entered date the engine can use: a real calendar date in the supported years, or null. */
export function usableDate(value: string): IsoDate | null {
  const v = value.trim()
  if (!isIsoDate(v)) return null
  const year = Number(v.slice(0, 4))
  return year >= FIRST_YEAR && year <= LAST_YEAR ? v : null
}

const ORDER: ItemId[] = ['ask', 'windowOpens', 'noticeBy', 'inspection', 'fixPeriod', 'moveOut', 'depositDue', 'requestBy', 'documentsDue']

export function parseDollars(value: string): number | null {
  const v = value.trim().replace(/^\$/, '')
  // Commas only as thousands separators ("1,250"), never as a decimal mark ("12,50").
  if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/.test(v)) return null
  return Number(v.replace(/,/g, ''))
}

export function buildPlan(inputs: Inputs): Plan {
  const problems: Plan['problems'] = {}
  const check = (field: keyof Inputs, label: string): IsoDate | null => {
    const raw = inputs[field].trim()
    if (raw === '') return null
    if (!isIsoDate(raw)) {
      problems[field] = `${label} is not a calendar date.`
      return null
    }
    const d = usableDate(raw)
    if (!d) problems[field] = `Enter a date in the years ${FIRST_YEAR} to ${LAST_YEAR}.`
    return d
  }
  const moveOut = check('moveOut', 'The move-out day')
  const leaseEnd = check('leaseEnd', 'The lease end date')
  const inspectionDate = check('inspectionDate', 'The inspection date')
  const statementReceived = check('statementReceived', 'The day you received the statement')
  const requestReceived = check('requestReceived', 'The day the landlord received your request')
  const usableTime = inspectionTimeOf(inputs.inspectionTime)
  const inspectionTime = usableTime ?? DEFAULT_INSPECTION_TIME
  if (usableTime === null) problems.inspectionTime = 'The inspection time is not a time of day.'

  const items: PlanItem[] = []

  items.push({
    id: 'ask',
    tag: 'Your step',
    who: 'you',
    title: 'Ask for an initial inspection, in writing',
    date: null,
    summary:
      'The inspection happens only if you ask for it. It shows you what the landlord plans to deduct while you can still fix it. The letter below is a template for asking.',
    quotes: ['inspectionWindow', 'inspectionNotRequested', 'inspectionPurpose'],
    notes: [],
  })

  const windowOpens = leaseEnd ? addDays(leaseEnd, -INSPECTION_WINDOW_DAYS) : null
  items.push({
    id: 'windowOpens',
    tag: 'Window opens',
    who: 'landlord',
    title: 'Earliest day for the initial inspection',
    date: windowOpens,
    how: leaseEnd ? `${formatDate(leaseEnd)} (end of lease) minus 14 calendar days (two weeks)` : undefined,
    waitingFor: leaseEnd ? undefined : 'Add the day your lease ends.',
    summary: 'The inspection you ask for can be no earlier than two weeks before your lease ends.',
    quotes: ['inspectionWindow', 'inspectionSchedule'],
    notes: [],
  })

  const timeUsable = !problems.inspectionTime
  if (inspectionDate && timeUsable) {
    const before = hoursBefore({ date: inspectionDate, time: inspectionTime }, NOTICE_HOURS)
    const notes: Note[] = []
    if (before.kind === 'missing') {
      notes.push({
        tone: 'warn',
        text: `${formatTime(inspectionTime)} does not happen on ${formatDate(inspectionDate)} in California: clocks skip that hour. Pick another time.`,
        quotes: [],
      })
    } else if (before.ambiguous) {
      notes.push({
        tone: 'info',
        text: `${formatTime(inspectionTime)} happens twice on ${formatDate(inspectionDate)} in California because clocks go back an hour. This date uses the first time.`,
        quotes: [],
      })
    }
    items.push({
      id: 'noticeBy',
    tag: 'Landlord deadline',
      who: 'landlord',
      title: 'Latest time for the landlord’s written notice of the inspection',
      date: before.kind === 'ok' ? before.wall.date : null,
      time: before.kind === 'ok' ? before.wall.time : undefined,
      how: `${formatTime(inspectionTime)} on ${formatDate(inspectionDate)} minus 48 hours, in California time`,
      waitingFor: before.kind === 'ok' ? undefined : 'Pick an inspection time that exists on that day.',
      summary:
        'For the inspection time you want, the landlord’s written notice of the date and time has to come at least 48 hours ahead, unless you both sign a waiver.',
      quotes: ['inspectionNotice', 'noticeWaiver'],
      notes,
    })
  }

  if (inspectionDate) {
    const notes: Note[] = []
    if (windowOpens && compareIso(inspectionDate, windowOpens) < 0) {
      notes.push({
        tone: 'warn',
        text: `This is before ${formatDate(windowOpens)}, the earliest day the section allows for the initial inspection.`,
        quotes: ['inspectionWindow'],
      })
    }
    if (leaseEnd && compareIso(inspectionDate, leaseEnd) > 0) {
      notes.push({
        tone: 'warn',
        text: `This is after your lease ends on ${formatDate(leaseEnd)}, so there would be no time left to fix anything the inspection finds.`,
        quotes: ['fixPeriod'],
      })
    }
    items.push({
      id: 'inspection',
    tag: 'Your date',
      who: 'entry',
      title: 'Your initial inspection',
      date: inspectionDate,
      time: timeUsable ? inspectionTime : undefined,
      summary:
        'The date and time you want to ask for. The landlord then gives you an itemized statement of the repairs or cleanings it proposes to deduct for.',
      quotes: ['inspectionStatement'],
      notes,
    })
    if (leaseEnd && compareIso(inspectionDate, leaseEnd) <= 0) {
      items.push({
        id: 'fixPeriod',
    tag: 'Your window',
        who: 'you',
        title: 'Fix what the inspection lists',
        date: inspectionDate,
        until: leaseEnd,
        how: `From the inspection on ${formatDate(inspectionDate)} until your tenancy ends on ${formatDate(leaseEnd)}`,
        summary: 'Between the inspection and the end of your tenancy you can fix the listed problems to avoid those deductions.',
        quotes: ['fixPeriod'],
        notes: [],
      })
    }
  }

  const moveNotes: Note[] = []
  if (moveOut && leaseEnd && compareIso(moveOut, leaseEnd) > 0) {
    moveNotes.push({
      tone: 'info',
      text: `You move out after your lease end date (${formatDate(leaseEnd)}). The 21 days count from the day you vacate.`,
      quotes: ['returnDeadline'],
    })
  }
  items.push({
    id: 'moveOut',
    tag: 'Your date',
    who: 'entry',
    title: 'You move out and hand back the keys',
    date: moveOut,
    waitingFor: moveOut ? undefined : 'Add the day you move out.',
    summary: 'Day zero. The 21 calendar days for the deposit count from the day you vacate.',
    quotes: ['returnDeadline'],
    notes: moveNotes,
  })

  const depositDue = moveOut ? addDays(moveOut, RETURN_DAYS) : null
  items.push({
    id: 'depositDue',
    tag: 'Landlord deadline',
    who: 'landlord',
    title: 'Deposit back, with an itemized statement',
    date: depositDue,
    how: moveOut ? `${formatDate(moveOut)} (move-out) plus 21 calendar days` : undefined,
    waitingFor: moveOut ? undefined : 'Add the day you move out.',
    summary:
      'By this day the landlord has to furnish an itemized statement of the deposit and return whatever is left of it. Weekends and holidays are counted like any other day here.',
    quotes: ['returnDeadline'],
    notes:
      statementReceived && depositDue && compareIso(statementReceived, depositDue) > 0
        ? [
            {
              tone: 'info',
              text: `You received the statement after ${formatDate(depositDue)}. When it was furnished, and what follows if it was late, are outside what this app covers.`,
              quotes: [],
            },
          ]
        : [],
  })

  const requestBy = statementReceived ? addDays(statementReceived, REQUEST_DAYS) : null
  items.push({
    id: 'requestBy',
    tag: 'Your deadline',
    who: 'you',
    title: 'Last day to ask for receipts and other documents',
    date: requestBy,
    how: statementReceived ? `${formatDate(statementReceived)} (statement received) plus 14 calendar days` : undefined,
    waitingFor: statementReceived ? undefined : 'Add the day you received the itemized statement.',
    summary:
      'If you ask within 14 days of receiving the statement, the landlord has to send the documents for the charges, even when the deductions are $125 or less.',
    quotes: ['documentsRequest'],
    notes: [],
  })

  const documentsDue = requestReceived ? addDays(requestReceived, COMPLY_DAYS) : null
  const docNotes: Note[] = []
  if (requestReceived && statementReceived && compareIso(requestReceived, statementReceived) < 0) {
    docNotes.push({ tone: 'warn', text: 'This is before the day you received the statement. Check both dates.', quotes: [] })
  } else if (requestReceived && requestBy && compareIso(requestReceived, requestBy) > 0) {
    docNotes.push({
      tone: 'info',
      text: `The landlord received your request after ${formatDate(requestBy)}. The window counts from when you make the request, which this app does not know. It does not decide whether your request was in time.`,
      quotes: ['documentsRequest'],
    })
  }
  items.push({
    id: 'documentsDue',
    tag: 'Landlord deadline',
    who: 'landlord',
    title: 'Documents due from the landlord',
    date: documentsDue,
    how: requestReceived ? `${formatDate(requestReceived)} (request received) plus 14 calendar days` : undefined,
    waitingFor: requestReceived ? undefined : 'Add the day the landlord received your request.',
    summary: 'After your request reaches the landlord, it has 14 calendar days to send the documents.',
    quotes: ['documentsDue', 'documents'],
    notes: docNotes,
  })

  let deductions: DeductionRule = { kind: 'none' }
  if (inputs.deductions.trim() !== '') {
    const amount = parseDollars(inputs.deductions)
    if (amount === null) {
      deductions = { kind: 'invalid', text: inputs.deductions }
      problems.deductions = 'Enter the deductions as dollars, for example 120 or 120.50.'
    } else {
      deductions = amount <= DOCUMENTS_THRESHOLD ? { kind: 'atOrUnder', amount } : { kind: 'over', amount }
    }
  }

  return { items: sortItems(items), deductions, problems }
}

// Dated items in date order; an item waiting for an input stays after the item it follows in ORDER.
function sortItems(items: PlanItem[]): PlanItem[] {
  const keyed: { item: PlanItem; key: string; rank: number }[] = []
  let lastKey = ''
  for (const item of [...items].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))) {
    const key = item.date ? `${item.date} ${item.time ?? '99:99'}` : lastKey
    keyed.push({ item, key, rank: ORDER.indexOf(item.id) })
    lastKey = key
  }
  return keyed
    .sort((a, b) => (a.key === b.key ? a.rank - b.rank : a.key < b.key ? -1 : 1))
    .map((k) => k.item)
}

/** "in 12 days", "today", "3 days ago", relative to `today`. */
export function relative(date: IsoDate, today: IsoDate): string {
  const n = daysBetween(today, date)
  if (n === 0) return 'today'
  if (n === 1) return 'tomorrow'
  if (n === -1) return 'yesterday'
  return n > 0 ? `in ${n} days` : `${-n} days ago`
}
