// The bundled statute, its provenance, the parser that files each paragraph under its citation,
// and every quote the app can show.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseSection, textOf, within } from '../src/law/parse.ts'
import { QUOTES } from '../src/law/quotes.ts'
import { SOURCE, checkText, normalise, sha256Hex } from '../src/law/source.ts'
import { STATUTE_TEXT } from '../src/law/statute.ts'

const root = join(import.meta.dirname, '..')
const FILE = readFileSync(join(root, 'law', 'civ-1950.5.txt'), 'utf8')
const RECORD = readFileSync(join(root, 'law', 'SOURCE.md'), 'utf8')
const paragraphs = parseSection(FILE)

describe('the bundled text', () => {
  it('is the file the app imports, byte for byte', () => {
    expect(STATUTE_TEXT).toBe(FILE)
  })

  it('matches the length and SHA-256 recorded in law/SOURCE.md', async () => {
    const recorded = /SHA-256 `([0-9a-f]{64})`/.exec(RECORD)?.[1]
    const chars = /is ([\d,]+) characters/.exec(RECORD)?.[1]
    expect(recorded).toBe(SOURCE.sha256)
    expect(Number(chars?.replace(/,/g, ''))).toBe(SOURCE.characters)
    const text = normalise(FILE)
    expect(Array.from(text).length).toBe(SOURCE.characters)
    expect(await sha256Hex(text)).toBe(SOURCE.sha256)
    expect(await checkText(FILE)).toMatchObject({ state: 'match' })
  })

  it('reports a mismatch when one character changes', async () => {
    expect(await checkText(FILE.replace('21 calendar days', '20 calendar days'))).toMatchObject({ state: 'mismatch' })
  })

  it('names the version it holds, as printed on the page', () => {
    expect(FILE.trimEnd().endsWith(SOURCE.history)).toBe(true)
    expect(RECORD).toContain(SOURCE.url)
  })
})

describe('the citation parser', () => {
  it('finds subdivisions (a) to (r) once each, in order', () => {
    const subs = [...new Set(paragraphs.map((p) => /^\(([a-z])\)/.exec(p.path)?.[1]).filter(Boolean))]
    expect(subs.join('')).toBe('abcdefghijklmnopqr')
  })

  it('files the paragraphs the app relies on under the right citations', () => {
    const pathOf = (start: string) => paragraphs.find((p) => p.text.startsWith(start))?.path
    expect(pathOf('No later than 21 calendar days')).toBe('(h)(1)')
    expect(pathOf('Subject to subparagraph (C), and except as provided by clause (ii), the landlord shall return')).toBe('(h)(1)(A)(i)')
    expect(pathOf('If the landlord received the security or rental payments')).toBe('(h)(1)(A)(ii)(I)')
    expect(pathOf('Upon termination of the landlord’s interest')).toBe('(i)')
    expect(pathOf('The landlord is a natural person')).toBe('(c)(5)(A)(i)')
    expect(pathOf('The deductions for repairs and cleaning together')).toBe('(h)(4)(A)')
    expect(pathOf('Notwithstanding paragraph (4)')).toBe('(h)(5)')
    expect(pathOf('At a reasonable time') ?? pathOf('Within a reasonable time after notification')).toBe('(f)(1)')
    expect(pathOf('“State law permits former tenants')).toBe('(f)(1)')
    expect(pathOf('(Amended by Stats. 2025')).toBe('history')
  })

  it('keeps every paragraph offset pointing at its text', () => {
    for (const p of paragraphs) expect(FILE.slice(p.start, p.start + p.text.length)).toBe(p.text)
  })

  it('treats a citation as containing its own sub-citations only', () => {
    expect(within('(h)(1)(A)', '(h)(1)')).toBe(true)
    expect(within('(h)(1)', '(h)(1)')).toBe(true)
    expect(within('(h)(10)', '(h)(1)')).toBe(false)
    expect(within('(f)(1)', '(h)')).toBe(false)
  })
})

describe('every quote the app can show', () => {
  for (const [id, q] of Object.entries(QUOTES)) {
    it(`${id}: is a whole sentence of the bundled text, inside ${q.cite}`, () => {
      const at = FILE.indexOf(q.sentence)
      expect(at, 'the sentence is a substring of law/civ-1950.5.txt').toBeGreaterThanOrEqual(0)
      expect(textOf(paragraphs, q.cite), `the sentence lies inside ${q.cite}`).toContain(q.sentence)
      // A whole sentence: it starts a paragraph or follows ". ", and it ends a paragraph or is followed by a space.
      const para = paragraphs.find((p) => p.start <= at && at < p.start + p.text.length)!
      const startsParagraph = at === para.start
      expect(startsParagraph || FILE.slice(at - 2, at) === '. ').toBe(true)
      expect(/[.:]$/.test(q.sentence)).toBe(true)
      const after = FILE[at + q.sentence.length]
      expect(after === undefined || after === '\n' || after === ' ').toBe(true)
      expect(q.sentence).toContain(q.mark)
    })
  }
})
