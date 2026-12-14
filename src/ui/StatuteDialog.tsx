import { useEffect, useLayoutEffect, useRef } from 'react'
import { QUOTES, fullCite, type QuoteId } from '../law/quotes.ts'
import { SOURCE } from '../law/source.ts'
import { PARAGRAPHS } from '../law/statute.ts'

interface Props {
  quoteId: QuoteId | null
  onClose: () => void
}

/** The whole section as bundled, opened at one quoted sentence. */
export function StatuteDialog({ quoteId, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const markRef = useRef<HTMLElement>(null)
  const q = quoteId ? QUOTES[quoteId] : null

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (q && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!q && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [q])

  useEffect(() => {
    if (!q) return
    const mark = markRef.current
    if (!mark) return
    mark.scrollIntoView?.({ block: 'center' })
    mark.focus({ preventScroll: true })
  }, [q])

  // The sentence sits in exactly one paragraph; find it by position, not by text, so repeats cannot confuse it.
  let target = -1
  if (q) {
    target = PARAGRAPHS.findIndex((p) => p.text.includes(q.sentence))
  }

  return (
    <dialog
      ref={ref}
      className="statute"
      aria-labelledby="statute-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <div className="statute-head">
        <div>
          <h2 id="statute-title">California Civil Code section 1950.5</h2>
          <p className="statute-version">
            The text as bundled with this app: {SOURCE.versionLabel}, retrieved {SOURCE.retrieved} from the{' '}
            <a href={SOURCE.url} target="_blank" rel="noreferrer">
              official California Legislative Information page
            </a>
            .
          </p>
          {q ? (
            <p className="statute-at">
              Highlighted: the sentence from <span className="cite">{q.cite}</span>, {fullCite(q.cite)}.
            </p>
          ) : null}
        </div>
        <button type="button" className="close" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="statute-body">
        {q
          ? PARAGRAPHS.map((p, i) => {
              const at = i === target ? p.text.indexOf(q.sentence) : -1
              return (
                <p key={i} className={`para${i === target ? ' para-target' : ''}`}>
                  {p.path && p.path !== 'history' ? <span className="para-path">{p.path}</span> : null}
                  {at >= 0 ? (
                    <>
                      {p.text.slice(0, at)}
                      <mark ref={markRef} tabIndex={-1}>
                        {q.sentence}
                      </mark>
                      {p.text.slice(at + q.sentence.length)}
                    </>
                  ) : (
                    p.text
                  )}
                </p>
              )
            })
          : null}
      </div>
    </dialog>
  )
}
