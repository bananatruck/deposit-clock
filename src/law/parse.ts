// Splits the text of Civil Code section 1950.5 into paragraphs and gives each one its citation path,
// for example "(h)(1)" or "(h)(1)(A)(ii)(I)". The parser knows only the marker shapes the section uses:
// subdivisions (a) to (r), paragraphs (1), subparagraphs (A), clauses (i) and subclauses (I).

export interface Paragraph {
  /** Citation path such as "(f)(1)". Paragraphs with no marker continue the one before them. */
  path: string
  /** The paragraph text after its markers. */
  text: string
  /** Offset of `text` in the whole section text. */
  start: number
}

type Level = 'sub' | 'para' | 'subpara' | 'clause' | 'subclause'

const ROMAN_LOWER = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x']
const ROMAN_UPPER = ROMAN_LOWER.map((r) => r.toUpperCase())

function classify(marker: string, currentSub: string, firstOnLine: boolean): Level | null {
  if (/^\d+$/.test(marker)) return 'para'
  // A single lower-case letter is the next subdivision only when it opens a line and follows the
  // current subdivision; otherwise "(i)" is a clause, as in "(A) (i) Subject to subparagraph (C)".
  const next = currentSub === '' ? 'a' : String.fromCharCode(currentSub.charCodeAt(0) + 1)
  if (firstOnLine && marker === next) return 'sub'
  if (ROMAN_LOWER.includes(marker)) return 'clause'
  if (ROMAN_UPPER.includes(marker)) return 'subclause'
  if (/^[A-Z]$/.test(marker)) return 'subpara'
  return null
}

const ORDER: Level[] = ['sub', 'para', 'subpara', 'clause', 'subclause']

export function parseSection(text: string): Paragraph[] {
  const paragraphs: Paragraph[] = []
  const stack: Record<Level, string> = { sub: '', para: '', subpara: '', clause: '', subclause: '' }
  let lastPath = ''
  const blocks = /[^\n]+/g
  let block: RegExpExecArray | null
  while ((block = blocks.exec(text))) {
    let line = block[0]
    let offset = block.index
    let sawMarker = false
    for (;;) {
      const m = /^\(([0-9]+|[a-zA-Z]{1,4})\) /.exec(line)
      if (!m) break
      const level = classify(m[1]!, stack.sub, !sawMarker)
      if (!level) break
      stack[level] = m[1]!
      for (const deeper of ORDER.slice(ORDER.indexOf(level) + 1)) stack[deeper] = ''
      line = line.slice(m[0].length)
      offset += m[0].length
      sawMarker = true
    }
    if (sawMarker) lastPath = ORDER.map((l) => (stack[l] ? `(${stack[l]})` : '')).join('')
    // The history note printed under the section is not part of any subdivision.
    if (!sawMarker && line.startsWith('(Amended by')) lastPath = 'history'
    // limit: a paragraph with no marker continues the paragraph before it. That is right for the notice text
    // inside (f)(1), but the closing sentence of (j) is filed under (j)(3); no quote in this app uses it.
    paragraphs.push({ path: lastPath, text: line, start: offset })
  }
  return paragraphs
}

/** True when `path` is `cite` or lies inside it: "(h)(1)(A)" is inside "(h)(1)" and "(h)". */
export function within(path: string, cite: string): boolean {
  return path === cite || path.startsWith(cite + '(')
}

/** All text of the paragraphs inside a citation, joined by newlines. */
export function textOf(paragraphs: Paragraph[], cite: string): string {
  return paragraphs.filter((p) => within(p.path, cite)).map((p) => p.text).join('\n')
}
