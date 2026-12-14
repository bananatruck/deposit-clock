// The printable request letters: a template the renter edits and sends. It quotes the section and makes
// no other legal statement. Blank fields stay as visible [bracketed] placeholders.

import { addDays, formatDate } from './civil.ts'
import { formatTime, resolveWall } from './pacific.ts'
import { inspectionTimeOf, usableDate, type Inputs } from './plan.ts'
import { QUOTES, fullCite } from '../law/quotes.ts'

export interface LetterDetails {
  tenantName: string
  unitAddress: string
  landlordName: string
  landlordAddress: string
  contact: string
  forwardingAddress: string
  includeDocuments: boolean
}

export const EMPTY_LETTER: LetterDetails = {
  tenantName: '',
  unitAddress: '',
  landlordName: '',
  landlordAddress: '',
  contact: '',
  forwardingAddress: '',
  includeDocuments: false,
}

function or(value: string, placeholder: string): string {
  const v = value.trim()
  return v === '' ? `[${placeholder}]` : v
}

function dateOr(value: string, placeholder: string): string {
  const d = usableDate(value)
  return d ? formatDate(d) : `[${placeholder}]`
}

function quoted(id: keyof typeof QUOTES): string {
  return `"${QUOTES[id].sentence}"`
}

export function buildLetter(inputs: Inputs, details: LetterDetails, today: string): string {
  const lines: string[] = []
  const leaseEnd = inputs.leaseEnd.trim()
  const usableLeaseEnd = usableDate(leaseEnd)
  const windowOpens = usableLeaseEnd ? formatDate(addDays(usableLeaseEnd, -14)) : '[two weeks before your lease ends]'
  const inspectionDate = usableDate(inputs.inspectionDate)
  // A time that is not a time, or that clocks skip on that date in California, stays a placeholder.
  const usableTime = inspectionTimeOf(inputs.inspectionTime)
  const timeExists = usableTime !== null && (!inspectionDate || resolveWall({ date: inspectionDate, time: usableTime }).kind !== 'missing')
  const time = usableTime && timeExists ? formatTime(usableTime) : '[time]'

  lines.push(or(details.tenantName, 'Your name'))
  lines.push(or(details.unitAddress, 'Your address at the rental'))
  lines.push(or(details.contact, 'Your email or phone'))
  lines.push('')
  lines.push(dateOr(today, 'Date'))
  lines.push('')
  lines.push(`To: ${or(details.landlordName, 'Landlord or property manager')}`)
  lines.push(or(details.landlordAddress, 'Landlord address'))
  lines.push('')
  lines.push('Re: Request for an initial inspection before I move out')
  lines.push('')
  lines.push(`Dear ${or(details.landlordName, 'Landlord or property manager')},`)
  lines.push('')
  lines.push(
    `I rent ${or(details.unitAddress, 'your address at the rental')}. My tenancy ends on ${dateOr(leaseEnd, 'lease end date')}, and I plan to move out on ${dateOr(inputs.moveOut, 'move-out date')}.`,
  )
  lines.push('')
  lines.push(`I am asking for an initial inspection of the unit. ${fullCite(QUOTES.inspectionWindow.cite)} reads:`)
  lines.push('')
  lines.push(quoted('inspectionWindow'))
  lines.push('')
  if (inspectionDate) {
    lines.push(
      `I would like the inspection on ${formatDate(inspectionDate)} at ${time}, or at another date and time that works for both of us on or after ${windowOpens}.`,
    )
  } else {
    lines.push(`I would like to agree on a date and time for the inspection on or after ${windowOpens}.`)
  }
  lines.push('')
  lines.push(`Please send me written notice of the date and time. The same subdivision reads:`)
  lines.push('')
  lines.push(quoted('inspectionNotice'))
  lines.push('')
  lines.push(`You can reach me at ${or(details.contact, 'your email or phone')}.`)
  lines.push('')
  lines.push('Sincerely,')
  lines.push(or(details.tenantName, 'Your name'))

  if (details.includeDocuments) {
    lines.push('')
    lines.push('----------------------------------------')
    lines.push('')
    lines.push(or(details.tenantName, 'Your name'))
    lines.push(or(details.forwardingAddress, 'Your forwarding address'))
    lines.push('')
    // Sent after the statement arrives, not on the day this is printed.
    lines.push('[Date you send this request]')
    lines.push('')
    lines.push(`To: ${or(details.landlordName, 'Landlord or property manager')}`)
    lines.push(or(details.landlordAddress, 'Landlord address'))
    lines.push('')
    lines.push('Re: Request for documentation of deductions from my security deposit')
    lines.push('')
    lines.push(`Dear ${or(details.landlordName, 'Landlord or property manager')},`)
    lines.push('')
    lines.push(
      `I received your itemized statement for ${or(details.unitAddress, 'your address at the rental')} on ${dateOr(inputs.statementReceived, 'date you received the statement')}. I am asking for the documentation of the charges deducted from my security deposit. ${fullCite(QUOTES.documentsRequest.cite)} reads:`,
    )
    lines.push('')
    lines.push(quoted('documentsRequest'))
    lines.push(quoted('documentsDue'))
    lines.push('')
    lines.push(`Please send the documents to ${or(details.forwardingAddress, 'your forwarding address')}.`)
    lines.push('')
    lines.push('Sincerely,')
    lines.push(or(details.tenantName, 'Your name'))
  }
  return lines.join('\n')
}
