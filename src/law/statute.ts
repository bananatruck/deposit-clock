import text from '../../law/civ-1950.5.txt?raw'
import { parseSection } from './parse.ts'

/** The bundled text of Civil Code section 1950.5, exactly as stored in law/civ-1950.5.txt. */
export const STATUTE_TEXT: string = text

export const PARAGRAPHS = parseSection(STATUTE_TEXT)
