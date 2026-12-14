// Every sentence of Civil Code section 1950.5 that the app shows, copied character for character from
// law/civ-1950.5.txt (curly apostrophes included). tests/quotes.test.ts checks that each one is a whole
// sentence of that file and lies inside the subdivision it is filed under.

export interface Quote {
  /** Citation inside section 1950.5, such as "(h)(1)". */
  cite: string
  /** One whole sentence, exactly as printed. */
  sentence: string
  /** The words the app highlights: a part of `sentence`. */
  mark: string
}

export const QUOTES = {
  scope: {
    cite: '(a)',
    sentence: 'This section applies to security for a rental agreement for residential property that is used as the dwelling of the tenant.',
    mark: 'residential property that is used as the dwelling of the tenant',
  },
  unpaidRent: {
    cite: '(b)(1)',
    sentence: 'The compensation of a landlord for a tenant’s default in the payment of rent.',
    mark: 'default in the payment of rent',
  },
  damage: {
    cite: '(b)(2)',
    sentence: 'The repair of damages to the premises, exclusive of ordinary wear and tear, caused by the tenant or by a guest or licensee of the tenant.',
    mark: 'exclusive of ordinary wear and tear',
  },
  cleaning: {
    cite: '(b)(3)',
    sentence: 'The cleaning of the premises upon termination of the tenancy necessary to return the unit to the same level of cleanliness it was in at the inception of the tenancy.',
    mark: 'the same level of cleanliness it was in at the inception of the tenancy',
  },
  reasonable: {
    cite: '(e)(1)',
    sentence: 'Subject to paragraph (2), the landlord may claim of the security only those amounts as are reasonably necessary for the purposes specified in subdivision (b).',
    mark: 'only those amounts as are reasonably necessary',
  },
  wearAndTear: {
    cite: '(e)(2)(A)',
    sentence: 'The landlord shall not assert a claim against the tenant or the security for damages to the premises or any defective conditions that preexisted the tenancy, for ordinary wear and tear or the effects thereof, whether the wear and tear preexisted the tenancy or occurred during the tenancy, or for the cumulative effects of ordinary wear and tear occurring during any one or more tenancies.',
    mark: 'for ordinary wear and tear or the effects thereof',
  },
  inspectionOption: {
    cite: '(f)(1)',
    sentence: 'Within a reasonable time after notification of either party’s intention to terminate the tenancy, or before the end of the lease term, the landlord shall notify the tenant in writing of the tenant’s option to request an initial inspection and of the tenant’s right to be present at the inspection.',
    mark: 'notify the tenant in writing of the tenant’s option to request an initial inspection',
  },
  inspectionWindow: {
    cite: '(f)(1)',
    sentence: 'At a reasonable time, but no earlier than two weeks before the termination or the end of lease date, the landlord, or an agent of the landlord, shall, upon the request of the tenant, make an initial inspection of the premises prior to any final inspection the landlord makes after the tenant has vacated the premises.',
    mark: 'no earlier than two weeks before the termination or the end of lease date',
  },
  inspectionPurpose: {
    cite: '(f)(1)',
    sentence: 'The purpose of the initial inspection shall be to allow the tenant an opportunity to remedy identified deficiencies, in a manner consistent with the rights and obligations of the parties under the rental agreement, in order to avoid deductions from the security.',
    mark: 'an opportunity to remedy identified deficiencies',
  },
  inspectionNotRequested: {
    cite: '(f)(1)',
    sentence: 'If a tenant chooses not to request an initial inspection, the duties of the landlord under this subdivision are discharged.',
    mark: 'chooses not to request an initial inspection',
  },
  inspectionSchedule: {
    cite: '(f)(1)',
    sentence: 'If an inspection is requested, the parties shall attempt to schedule the inspection at a mutually acceptable date and time.',
    mark: 'a mutually acceptable date and time',
  },
  inspectionNotice: {
    cite: '(f)(1)',
    sentence: 'The landlord shall give at least 48 hours’ prior written notice of the date and time of the inspection if either a mutual time is agreed upon, or if a mutually agreed time cannot be scheduled but the tenant still wishes an inspection.',
    mark: 'at least 48 hours’ prior written notice of the date and time of the inspection',
  },
  noticeWaiver: {
    cite: '(f)(1)',
    sentence: 'The tenant and landlord may agree to forgo the 48-hour prior written notice by both signing a written waiver.',
    mark: 'may agree to forgo the 48-hour prior written notice',
  },
  inspectionStatement: {
    cite: '(f)(2)',
    sentence: 'Based on the inspection, the landlord shall give the tenant an itemized statement specifying repairs or cleanings that are proposed to be the basis of any deductions from the security the landlord intends to make pursuant to paragraphs (1) to (4), inclusive, of subdivision (b).',
    mark: 'an itemized statement specifying repairs or cleanings',
  },
  fixPeriod: {
    cite: '(f)(3)',
    sentence: 'The tenant shall have the opportunity during the period following the initial inspection until termination of the tenancy to remedy identified deficiencies, in a manner consistent with the rights and obligations of the parties under the rental agreement, in order to avoid deductions from the security.',
    mark: 'during the period following the initial inspection until termination of the tenancy',
  },
  returnDeadline: {
    cite: '(h)(1)',
    sentence: 'No later than 21 calendar days after the tenant has vacated the premises, but not earlier than the time that either the landlord or the tenant provides a notice to terminate the tenancy under Section 1946 or 1946.1, Section 1161 of the Code of Civil Procedure, or not earlier than 60 calendar days prior to the expiration of a fixed-term lease, the landlord shall furnish the tenant, a copy of an itemized statement indicating the basis for, and the amount of, any security received and the disposition of the security, and shall return any remaining portion of the security to the tenant as follows:',
    mark: 'No later than 21 calendar days after the tenant has vacated the premises',
  },
  documents: {
    cite: '(h)(2)',
    sentence: 'The landlord shall also include, along with and at the same time the itemized statement is sent, copies of documents showing charges incurred and deducted by the landlord to repair or clean the premises, as follows:',
    mark: 'copies of documents showing charges incurred and deducted',
  },
  goodFaithEstimate: {
    cite: '(h)(3)',
    sentence: 'If a repair to be done by the landlord or the landlord’s employee cannot reasonably be completed within 21 calendar days after the tenant has vacated the premises, or if the documents from a person or entity providing services, materials, or supplies are not in the landlord’s possession within 21 calendar days after the tenant has vacated the premises, the landlord may deduct the amount of a good faith estimate of the charges that will be incurred and provide that estimate with the itemized statement.',
    mark: 'the landlord may deduct the amount of a good faith estimate of the charges that will be incurred',
  },
  estimateFollowUp: {
    cite: '(h)(3)',
    sentence: 'Within 14 calendar days of completing the repair or receiving the documentation, the landlord shall complete the requirements in paragraphs (1) and (2) in the manner specified.',
    mark: 'Within 14 calendar days of completing the repair or receiving the documentation',
  },
  documentsExceptions: {
    cite: '(h)(4)',
    sentence: 'The landlord need not comply with paragraph (2) or (3) if either of the following applies:',
    mark: 'need not comply with paragraph (2) or (3)',
  },
  smallDeductions: {
    cite: '(h)(4)(A)',
    sentence: 'The deductions for repairs and cleaning together do not exceed one hundred twenty-five dollars ($125).',
    mark: 'do not exceed one hundred twenty-five dollars ($125)',
  },
  documentsRequest: {
    cite: '(h)(5)',
    sentence: 'Notwithstanding paragraph (4), the landlord shall comply with paragraphs (2) and (3) when a tenant makes a request for documentation within 14 calendar days after receiving the itemized statement specified in paragraph (1).',
    mark: 'within 14 calendar days after receiving the itemized statement',
  },
  documentsDue: {
    cite: '(h)(5)',
    sentence: 'The landlord shall comply within 14 calendar days after receiving the request from the tenant.',
    mark: 'within 14 calendar days after receiving the request from the tenant',
  },
} as const satisfies Record<string, Quote>

export type QuoteId = keyof typeof QUOTES

export function quote(id: QuoteId): Quote {
  return QUOTES[id]
}

/** "Civil Code section 1950.5(h)(1)" */
export function fullCite(cite: string): string {
  return `Civil Code section 1950.5${cite}`
}
