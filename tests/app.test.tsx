import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QUOTES } from '../src/law/quotes.ts'
import { OFFICIAL_URL } from '../src/law/source.ts'
import { PARAGRAPHS } from '../src/law/statute.ts'
import { App } from '../src/ui/App.tsx'
import { HeroDemo, STEP_MS, WALK } from '../src/ui/HeroDemo.tsx'

const FILE = readFileSync(join(import.meta.dirname, '..', 'law', 'civ-1950.5.txt'), 'utf8')
const TODAY = '2026-12-14'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function shownQuotes(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.quote blockquote p'))
}

function expectEveryShownQuoteIsTheLaw() {
  const quotes = shownQuotes()
  expect(quotes.length).toBeGreaterThan(0)
  for (const p of quotes) {
    expect(FILE, `quote not in the statute: ${p.textContent}`).toContain(p.textContent!)
    const figure = p.closest('figure')!
    const id = figure.getAttribute('data-quote') as keyof typeof QUOTES
    expect(p.textContent).toBe(QUOTES[id].sentence)
    expect(within(figure).getByText(QUOTES[id].cite, { selector: '.cite' })).toBeInTheDocument()
  }
}

const tool = () => document.querySelector<HTMLElement>('.tool')!

describe('the page', () => {
  it('shows only sentences of the bundled statute, with their subdivisions, in every state of the tool', async () => {
    const user = userEvent.setup()
    render(<App today={TODAY} />)
    expectEveryShownQuoteIsTheLaw()
    for (const button of within(tool()).getAllByRole('button', { pressed: false })) {
      await user.click(button)
      expectEveryShownQuoteIsTheLaw()
    }
    fireEvent.change(screen.getByLabelText('Deductions for repairs and cleaning, in dollars'), { target: { value: '300' } })
    expectEveryShownQuoteIsTheLaw()
    fireEvent.change(screen.getByLabelText('Deductions for repairs and cleaning, in dollars'), { target: { value: '' } })
    expectEveryShownQuoteIsTheLaw()
  })

  it('says it is not legal advice, what it does not cover, and links to the official text', () => {
    render(<App today={TODAY} />)
    expect(screen.getByText('This is not legal advice.')).toBeInTheDocument()
    const limits = document.getElementById('limits')!
    for (const text of ['local rent ordinances', 'Commercial leases', 'Small claims court', '(c)(4) and (c)(5)(B)', '(h)(1)(A)(ii)']) {
      expect(limits.textContent).toContain(text)
    }
    const official = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === OFFICIAL_URL)
    expect(official.length).toBeGreaterThanOrEqual(2)
    expect(document.body.textContent).toContain('Effective January 1, 2026')
  })

  it('marks every summary as a summary, not the law', () => {
    render(<App today={TODAY} />)
    for (const s of document.querySelectorAll('.summary')) {
      expect(s.textContent).toMatch(/^In plain words \(our summary, not the law\):/)
    }
  })

  it('labels the sample in the hero and in the tool', () => {
    render(<App today={TODAY} />)
    expect(screen.getByText(/Sample: Ana’s move-out \(a scenario, not a real renter\)/)).toBeInTheDocument()
    expect(within(tool()).getByRole('status')).toHaveTextContent('Sample values in 13 fields.')
  })

  it('checks the bundled text against its recorded hash', async () => {
    render(<App today={TODAY} />)
    expect((await screen.findAllByText(/Matches: 26,194 characters/)).length).toBeGreaterThan(0)
  })
})

describe('the tool', () => {
  it('recomputes the deposit date from a new move-out day', async () => {
    const user = userEvent.setup()
    render(<App today={TODAY} />)
    fireEvent.change(screen.getByLabelText('The day you move out'), { target: { value: '2028-02-10' } })
    await user.click(within(tool()).getByRole('button', { name: /Deposit back, with an itemized statement/ }))
    const detail = document.getElementById('tool-detail')!
    expect(detail).toHaveTextContent('Thursday, March 2, 2028')
    expect(detail).toHaveTextContent('February 10, 2028 (move-out) plus 21 calendar days')
    expect(within(tool()).getByRole('status')).toHaveTextContent('Sample values in 12 fields.')
  })

  it('reports a date outside the supported years next to its field, without breaking the page', () => {
    render(<App today={TODAY} />)
    const field = screen.getByLabelText('The day your lease ends')
    fireEvent.change(field, { target: { value: '1900-01-01' } })
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter a date in the years 2000 to 2099.')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('The day you move out'), { target: { value: '2200-12-31' } })
    expect(screen.getAllByText('Enter a date in the years 2000 to 2099.').length).toBe(2)
  })

  it('qualifies the rule above $125 with the good faith estimate in (h)(3), quoted', () => {
    render(<App today={TODAY} />)
    fireEvent.change(screen.getByLabelText('Deductions for repairs and cleaning, in dollars'), { target: { value: '300' } })
    const card = document.querySelector<HTMLElement>('.rule-card')!
    expect(card.querySelector('[data-quote="goodFaithEstimate"]')).not.toBeNull()
    expect(card.querySelector('[data-quote="estimateFollowUp"]')).not.toBeNull()
    expect(card.querySelector('.summary')).toHaveTextContent('good faith estimate')
    expectEveryShownQuoteIsTheLaw()
  })

  it('reports an amount that is not dollars next to its field', () => {
    render(<App today={TODAY} />)
    const field = screen.getByLabelText('Deductions for repairs and cleaning, in dollars')
    fireEvent.change(field, { target: { value: 'about 100' } })
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter the deductions as dollars, for example 120 or 120.50.')).toBeInTheDocument()
  })

  it('clears the sample, leaving placeholders in the letter', async () => {
    const user = userEvent.setup()
    render(<App today={TODAY} />)
    await user.click(screen.getByRole('button', { name: 'Clear the sample' }))
    expect(within(tool()).getByRole('status')).toHaveTextContent('No sample values left.')
    const letter = screen.getByLabelText('Letter text (you can edit it here)') as HTMLTextAreaElement
    expect(letter.value).toContain('[Your name]')
    expect(letter.value).toContain('December 14, 2026')
    expect(letter.value).not.toContain('Ana')
  })

  it('clears only the sample values, keeping what the renter entered and their edited letter', async () => {
    const user = userEvent.setup()
    render(<App today={TODAY} />)
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Sam Example' } })
    fireEvent.change(screen.getByLabelText('The day you move out'), { target: { value: '2027-08-01' } })
    const letter = screen.getByLabelText('Letter text (you can edit it here)') as HTMLTextAreaElement
    fireEvent.change(letter, { target: { value: 'My own words' } })
    await user.click(screen.getByRole('button', { name: 'Clear the sample' }))
    expect(screen.getByLabelText('Your name')).toHaveValue('Sam Example')
    expect(screen.getByLabelText('The day you move out')).toHaveValue('2027-08-01')
    expect(screen.getByLabelText('The day your lease ends')).toHaveValue('')
    expect(screen.getByLabelText('Landlord address')).toHaveValue('')
    expect(letter.value).toBe('My own words')
    expect(within(tool()).getByRole('status')).toHaveTextContent('No sample values left.')
    await user.click(screen.getByRole('button', { name: 'Undo my edits' }))
    expect(letter.value.startsWith('Sam Example')).toBe(true)
  })

  it('keeps the renter’s edits to the letter until they undo them, and prints', async () => {
    const user = userEvent.setup()
    const print = vi.fn()
    vi.stubGlobal('print', print)
    render(<App today={TODAY} />)
    const letter = screen.getByLabelText('Letter text (you can edit it here)') as HTMLTextAreaElement
    expect(screen.getByText(/This is a template\./)).toBeInTheDocument()
    fireEvent.change(letter, { target: { value: 'My own words' } })
    expect(document.querySelector('.print-letter')).toHaveTextContent('My own words')
    await user.click(screen.getByRole('button', { name: 'Print the letter' }))
    expect(print).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Undo my edits' }))
    expect(letter.value).toContain('Re: Request for an initial inspection before I move out')
  })
})

describe('the full section', () => {
  it('opens at the quoted sentence and returns focus to the button that opened it', async () => {
    const user = userEvent.setup()
    render(<App today={TODAY} />)
    const proof = document.querySelector<HTMLElement>('.proof-live')!
    const button = within(proof).getByRole('button', { name: 'Show in the full section' })
    await user.click(button)
    const dialog = document.querySelector('dialog.statute')!
    expect(dialog).toHaveAttribute('open')
    const mark = dialog.querySelector('mark')!
    expect(mark.textContent).toBe(QUOTES.returnDeadline.sentence)
    expect(mark.closest('p')).toHaveTextContent('(h)(1)')
    expect(dialog.querySelectorAll('.para').length).toBe(PARAGRAPHS.length)
    await user.click(within(dialog as HTMLElement).getByRole('button', { name: 'Close' }))
    expect(dialog).not.toHaveAttribute('open')
    await act(() => new Promise((r) => requestAnimationFrame(() => r(null))))
    expect(button).toHaveFocus()
  })
})

describe('the hero walkthrough', () => {
  it('holds still while the full section is open from the hero, so focus can return to the button that opened it', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
    render(<App today={TODAY} />)
    const button = within(document.getElementById('hero-detail')!).getByRole('button', { name: 'Show in the full section' })
    fireEvent.click(button)
    expect(document.querySelector('dialog.statute')).toHaveAttribute('open')
    act(() => vi.advanceTimersByTime(STEP_MS * 3))
    expect(button.isConnected).toBe(true)
    fireEvent.click(within(document.querySelector('dialog.statute') as HTMLElement).getByRole('button', { name: 'Close' }))
    act(() => vi.advanceTimersByTime(50))
    expect(button).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Play the walkthrough' })).toBeInTheDocument()
  })


  it('marks whether its timer is running, so a test controlling the clock knows when to advance it', () => {
    vi.useFakeTimers()
    render(<HeroDemo today={TODAY} />)
    const body = document.querySelector('.window-body')!
    expect(body).toHaveAttribute('data-walkthrough', 'running')
    fireEvent.click(screen.getByRole('button', { name: 'Pause the walkthrough' }))
    expect(body).toHaveAttribute('data-walkthrough', 'stopped')
  })

  it('steps through the dates and stops when paused', () => {
    vi.useFakeTimers()
    render(<HeroDemo today={TODAY} />)
    const pressed = () => document.querySelector('.plan-item[aria-pressed="true"]')?.getAttribute('data-item')
    expect(pressed()).toBe('depositDue')
    act(() => vi.advanceTimersByTime(STEP_MS))
    expect(pressed()).toBe(WALK[WALK.indexOf('depositDue') + 1])
    fireEvent.click(screen.getByRole('button', { name: 'Pause the walkthrough' }))
    act(() => vi.advanceTimersByTime(STEP_MS * 3))
    expect(pressed()).toBe(WALK[WALK.indexOf('depositDue') + 1])
    expect(screen.getByRole('button', { name: 'Play the walkthrough' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('is a still with no pause control under reduced motion', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce') || query.includes('min-width'),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }))
    render(<HeroDemo today={TODAY} />)
    act(() => vi.advanceTimersByTime(STEP_MS * 3))
    expect(document.querySelector('.plan-item[aria-pressed="true"]')?.getAttribute('data-item')).toBe('depositDue')
    expect(screen.queryByRole('button', { name: /walkthrough/ })).toBeNull()
  })
})

describe('the How it works diagram', () => {
  it('opens each rule at the sentence it comes from', async () => {
    const user = userEvent.setup()
    render(<App today={TODAY} />)
    const how = document.getElementById('how')!
    const buttons = within(how).getAllByRole('button')
    expect(buttons.length).toBe(6)
    for (const button of buttons) {
      await user.click(button)
      const mark = document.querySelector('dialog.statute mark')!
      const cite = button.querySelector('.cite')!.textContent!
      const quote = Object.values(QUOTES).find((q) => q.sentence === mark.textContent)
      expect(quote?.cite).toBe(cite)
      await user.click(within(document.querySelector('dialog.statute') as HTMLElement).getByRole('button', { name: 'Close' }))
    }
  })
})
