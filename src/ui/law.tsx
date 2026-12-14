import { createContext, useContext } from 'react'
import type { QuoteId } from '../law/quotes.ts'

/** Opens the full text of the section at one quoted sentence. */
export type OpenLaw = (id: QuoteId, opener: HTMLElement | null) => void

export const LawContext = createContext<OpenLaw>(() => {})

export function useOpenLaw(): OpenLaw {
  return useContext(LawContext)
}
