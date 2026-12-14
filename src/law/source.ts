// Where the bundled text of the section came from (law/SOURCE.md is the record), and the check that the
// text in this build is the text that was retrieved.

export const OFFICIAL_URL =
  'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1950.5'

export const SOURCE = {
  url: OFFICIAL_URL,
  retrieved: 'December 13, 2026, about 9:20 pm Pacific time',
  history: '(Amended by Stats. 2025, Ch. 340, Sec. 1. (AB 414) Effective January 1, 2026.)',
  versionLabel: 'the version effective January 1, 2026',
  /** Characters of the normalised text, from "1950.5." to the end of the history note. */
  characters: 26194,
  sha256: '6cb82bf45c581a224a9d9d447d9fcf268ad54ac080886e6050116d5791aa65db',
} as const

/** Collapses every run of whitespace to one space, trims, and starts at "1950.5.", as law/SOURCE.md describes. */
export function normalise(text: string): string {
  const collapsed = text.replace(/\s+/g, ' ').trim()
  const at = collapsed.indexOf('1950.5.')
  return at < 0 ? collapsed : collapsed.slice(at)
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

export type CheckResult =
  | { state: 'match'; characters: number; hash: string }
  | { state: 'mismatch'; characters: number; hash: string }
  | { state: 'unavailable'; reason: string }

export async function checkText(text: string): Promise<CheckResult> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return { state: 'unavailable', reason: 'This browser does not offer SHA-256 to pages served without HTTPS.' }
  }
  const normalised = normalise(text)
  const hash = await sha256Hex(normalised)
  const characters = Array.from(normalised).length
  return { state: hash === SOURCE.sha256 && characters === SOURCE.characters ? 'match' : 'mismatch', characters, hash }
}
