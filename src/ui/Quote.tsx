import { QUOTES, fullCite, type QuoteId } from '../law/quotes.ts'
import { OFFICIAL_URL } from '../law/source.ts'
import { useOpenLaw } from './law.tsx'

/** One sentence of the section, word for word, with the words that matter highlighted. */
export function Quote({ id }: { id: QuoteId }) {
  const openLaw = useOpenLaw()
  const q = QUOTES[id]
  const at = q.sentence.indexOf(q.mark)
  return (
    <figure className="quote" data-quote={id}>
      <blockquote cite={OFFICIAL_URL}>
        <p>
          {q.sentence.slice(0, at)}
          <mark>{q.mark}</mark>
          {q.sentence.slice(at + q.mark.length)}
        </p>
      </blockquote>
      <figcaption>
        <span className="cite">{q.cite}</span>
        <span className="cite-name">{fullCite(q.cite)}, quoted word for word</span>
        <button type="button" className="text-button" onClick={(e) => openLaw(id, e.currentTarget)}>
          Show in the full section
        </button>
      </figcaption>
    </figure>
  )
}

/** Our own words, always shown as a summary next to the law, never as the law. */
export function Summary({ children }: { children: React.ReactNode }) {
  return (
    <p className="summary">
      <span className="summary-label">In plain words (our summary, not the law):</span> {children}
    </p>
  )
}
