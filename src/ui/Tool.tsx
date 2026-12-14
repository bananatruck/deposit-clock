import { useMemo, useState } from 'react'
import { localToday } from '../core/civil.ts'
import { EMPTY_LETTER, buildLetter, type LetterDetails } from '../core/letter.ts'
import { EMPTY_INPUTS, buildPlan, type Inputs, type ItemId, type Plan } from '../core/plan.ts'
import { SAMPLE_INPUTS, SAMPLE_LETTER } from '../core/sample.ts'
import { Planner } from './Planner.tsx'
import { Quote, Summary } from './Quote.tsx'

interface DateField {
  key: keyof Inputs
  label: string
  hint: string
  type: 'date' | 'time' | 'text'
}

const FIELDS: DateField[] = [
  { key: 'moveOut', label: 'The day you move out', hint: 'The day you vacate and hand back the keys.', type: 'date' },
  { key: 'leaseEnd', label: 'The day your lease ends', hint: 'The termination or end of lease date.', type: 'date' },
  { key: 'inspectionDate', label: 'Inspection date you want', hint: 'Optional.', type: 'date' },
  { key: 'inspectionTime', label: 'Inspection time', hint: 'Optional. California time; 10:00 am if blank.', type: 'time' },
  { key: 'statementReceived', label: 'The day you received the itemized statement', hint: 'Optional, once it arrives.', type: 'date' },
  { key: 'requestReceived', label: 'The day the landlord received your request for documents', hint: 'Optional.', type: 'date' },
  { key: 'deductions', label: 'Deductions for repairs and cleaning, in dollars', hint: 'Optional, from the statement.', type: 'text' },
]

const LETTER_FIELDS: { key: Exclude<keyof LetterDetails, 'includeDocuments'>; label: string }[] = [
  { key: 'tenantName', label: 'Your name' },
  { key: 'contact', label: 'Your email or phone' },
  { key: 'unitAddress', label: 'Your address at the rental' },
  { key: 'forwardingAddress', label: 'Your forwarding address' },
  { key: 'landlordName', label: 'Landlord or property manager' },
  { key: 'landlordAddress', label: 'Landlord address' },
]

function sampleCount(inputs: Inputs, details: LetterDetails): number {
  let n = 0
  for (const k of Object.keys(SAMPLE_INPUTS) as (keyof Inputs)[]) if (inputs[k] !== '' && inputs[k] === SAMPLE_INPUTS[k]) n++
  for (const f of LETTER_FIELDS) if (details[f.key] !== '' && details[f.key] === SAMPLE_LETTER[f.key]) n++
  return n
}

/** Empties every field that still holds its sample value and leaves the rest as the renter entered them. */
export function withoutSample<T extends object>(values: T, sample: T, empty: T): T {
  const out = { ...values }
  for (const key of Object.keys(sample) as (keyof T)[]) {
    if (values[key] === sample[key]) out[key] = empty[key]
  }
  return out
}

function Deductions({ plan }: { plan: Plan }) {
  const d = plan.deductions
  if (d.kind === 'none' || d.kind === 'invalid') {
    return (
      <>
        <p className="rule-lead">Enter the deductions from your statement to see which rule applies.</p>
        <Quote id="documentsExceptions" />
        <Quote id="smallDeductions" />
      </>
    )
  }
  const amount = d.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
  if (d.kind === 'atOrUnder') {
    return (
      <>
        <p className="rule-lead">
          <strong>{amount}</strong> is not more than $125.
        </p>
        <Quote id="documentsExceptions" />
        <Quote id="smallDeductions" />
        <Quote id="documentsRequest" />
        <Summary>
          With deductions of $125 or less, receipts do not have to come with the statement. You can still ask for them within 14
          days of receiving it, and then the landlord has to send them. A signed waiver under (h)(4)(B) also changes this; the app
          does not check for one.
        </Summary>
      </>
    )
  }
  return (
    <>
      <p className="rule-lead">
        <strong>{amount}</strong> is more than $125.
      </p>
      <Quote id="documents" />
      <Quote id="goodFaithEstimate" />
      <Quote id="estimateFollowUp" />
      <Quote id="smallDeductions" />
      <Summary>
        Above $125, copies of the receipts, invoices or other documents for the charges come with the itemized statement. If a
        repair cannot reasonably be finished, or the documents are not in hand, within 21 days of your move-out, the landlord may
        deduct a good faith estimate instead and send the documents within 14 days of finishing the repair or receiving them. A
        waiver you signed under (h)(4)(B) also changes this; the app does not check for one.
      </Summary>
    </>
  )
}

export function Tool({ today = localToday() }: { today?: string }) {
  const [inputs, setInputs] = useState<Inputs>(SAMPLE_INPUTS)
  const [details, setDetails] = useState<LetterDetails>(SAMPLE_LETTER)
  const [selected, setSelected] = useState<ItemId>('depositDue')
  const [edited, setEdited] = useState<string | null>(null)
  const plan = useMemo(() => buildPlan(inputs), [inputs])
  const generated = useMemo(() => buildLetter(inputs, details, today), [inputs, details, today])
  const letter = edited ?? generated
  const samples = sampleCount(inputs, details)

  const set = (key: keyof Inputs, value: string) => setInputs((prev) => ({ ...prev, [key]: value }))

  return (
    <div className="tool">
      <div className={`sample-banner${samples ? '' : ' sample-banner-off'}`} role="status">
        {samples ? (
          <p>
            <strong>Sample values in {samples} {samples === 1 ? 'field' : 'fields'}.</strong> They are Ana’s, a scenario written for
            this app. Replace them with yours, or clear them all.
          </p>
        ) : (
          <p>No sample values left. Everything below comes from what you entered.</p>
        )}
        <div className="banner-actions">
          <button
            type="button"
            className="button button-quiet"
            onClick={() => {
              // Only the sample goes: the renter's own entries and any edits to the letter stay.
              setInputs((prev) => withoutSample(prev, SAMPLE_INPUTS, EMPTY_INPUTS))
              setDetails((prev) => withoutSample(prev, SAMPLE_LETTER, EMPTY_LETTER))
            }}
          >
            Clear the sample
          </button>
          <button
            type="button"
            className="button button-quiet"
            onClick={() => {
              setInputs(SAMPLE_INPUTS)
              setDetails(SAMPLE_LETTER)
              setEdited(null)
            }}
          >
            Load Ana’s sample
          </button>
        </div>
      </div>

      <form className="fields" onSubmit={(e) => e.preventDefault()} aria-label="Your dates">
        {FIELDS.map((f) => {
          const id = `field-${f.key}`
          const problem = plan.problems[f.key]
          return (
            <div key={f.key} className="field">
              <label htmlFor={id}>{f.label}</label>
              <input
                id={id}
                name={f.key}
                type={f.type}
                inputMode={f.type === 'text' ? 'decimal' : undefined}
                value={inputs[f.key]}
                aria-describedby={`${id}-hint${problem ? ` ${id}-problem` : ''}`}
                aria-invalid={problem ? true : undefined}
                onChange={(e) => set(f.key, e.target.value)}
              />
              <span className="hint" id={`${id}-hint`}>
                {f.hint}
              </span>
              {problem ? (
                <span className="problem" id={`${id}-problem`}>
                  {problem}
                </span>
              ) : null}
            </div>
          )
        })}
      </form>

      <div className="tool-plan">
        <h3 className="tool-heading">Your checklist</h3>
        <p className="tool-sub">Pick any date to read the sentence of law it comes from.</p>
        <Planner items={plan.items} today={today} selected={selected} onSelect={setSelected} idPrefix="tool" headingLevel={4} />
      </div>

      <div className="rules">
        <section className="rule-card" aria-labelledby="rule-receipts">
          <h3 id="rule-receipts">Receipts for the deductions</h3>
          <Deductions plan={plan} />
        </section>
        <section className="rule-card" aria-labelledby="rule-deduct">
          <h3 id="rule-deduct">What the landlord may deduct for</h3>
          <Quote id="reasonable" />
          <Quote id="unpaidRent" />
          <Quote id="damage" />
          <Quote id="cleaning" />
          <Quote id="wearAndTear" />
          <Summary>
            Deductions are limited to unpaid rent, damage beyond ordinary wear and tear, cleaning back to how the unit was when you
            moved in, and a few lease-specific items in (b)(4), and only in reasonable amounts.
          </Summary>
        </section>
      </div>

      <section className="letter" aria-labelledby="letter-title">
        <div className="letter-intro">
          <h3 id="letter-title">Your request letter</h3>
          <p className="template-label">
            This is a template. Read it, change anything you need, then print it and send it yourself. Deposit Clock sends nothing and
            this is not legal advice.
          </p>
          <div className="letter-fields">
            {LETTER_FIELDS.map((f) => (
              <div className="field" key={f.key}>
                <label htmlFor={`letter-${f.key}`}>{f.label}</label>
                <input
                  id={`letter-${f.key}`}
                  value={details[f.key]}
                  onChange={(e) => setDetails((prev) => ({ ...prev, [f.key]: e.target.value }))}
                />
              </div>
            ))}
            <label className="check">
              <input
                type="checkbox"
                checked={details.includeDocuments}
                onChange={(e) => setDetails((prev) => ({ ...prev, includeDocuments: e.target.checked }))}
              />
              Add a second letter asking for the documents behind the deductions, under (h)(5)
            </label>
          </div>
        </div>
        <div className="letter-sheet">
          <label htmlFor="letter-text" className="letter-label">
            Letter text (you can edit it here)
          </label>
          <textarea
            id="letter-text"
            value={letter}
            spellCheck
            onChange={(e) => setEdited(e.target.value)}
            rows={24}
          />
          <div className="letter-actions">
            <button type="button" className="button button-accent" onClick={() => window.print()}>
              Print the letter
            </button>
            {edited !== null ? (
              <button type="button" className="button button-quiet" onClick={() => setEdited(null)}>
                Undo my edits
              </button>
            ) : null}
            {edited !== null && edited !== generated ? (
              <span className="hint">Your edits are kept. Changes to the fields above appear after you undo your edits.</span>
            ) : null}
          </div>
        </div>
        <div className="print-letter" aria-hidden="true">
          {letter}
        </div>
      </section>
    </div>
  )
}
