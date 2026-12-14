// Ana Reyes is a scenario written for this project, not a real person. Her dates and amounts are sample values.

import type { Inputs } from './plan.ts'
import type { LetterDetails } from './letter.ts'

export const SAMPLE_NAME = 'Ana'

export const SAMPLE_INPUTS: Inputs = {
  moveOut: '2027-05-29',
  leaseEnd: '2027-05-31',
  inspectionDate: '2027-05-20',
  inspectionTime: '10:00',
  statementReceived: '2027-06-14',
  requestReceived: '2027-06-16',
  deductions: '120',
}

export const SAMPLE_LETTER: LetterDetails = {
  tenantName: 'Ana Reyes',
  unitAddress: '123 Example Street, Apt 4, Long Beach, CA',
  landlordName: 'Sample Property Management',
  landlordAddress: '456 Sample Avenue, Long Beach, CA',
  contact: 'ana.reyes@example.com',
  forwardingAddress: '789 Placeholder Road, Fresno, CA',
  includeDocuments: true,
}
