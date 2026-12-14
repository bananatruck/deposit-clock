import { useEffect, useState } from 'react'
import { SOURCE, checkText, type CheckResult } from '../law/source.ts'
import { STATUTE_TEXT } from '../law/statute.ts'

/** Recomputes the SHA-256 of the bundled text in the browser and compares it with the one recorded at retrieval. */
export function useHashCheck(): CheckResult | null {
  const [result, setResult] = useState<CheckResult | null>(null)
  useEffect(() => {
    let alive = true
    checkText(STATUTE_TEXT).then(
      (r) => alive && setResult(r),
      (e: unknown) => alive && setResult({ state: 'unavailable', reason: String(e) }),
    )
    return () => {
      alive = false
    }
  }, [])
  return result
}

export function HashStatus({ result }: { result: CheckResult | null }) {
  if (!result) return <span className="hash hash-pending">Checking the text in your browser</span>
  if (result.state === 'unavailable') return <span className="hash hash-unavailable">Not checked: {result.reason}</span>
  if (result.state === 'mismatch') {
    return (
      <span className="hash hash-bad" role="alert">
        The text in this build does not match the record ({result.characters.toLocaleString('en-US')} characters, SHA-256 {result.hash.slice(0, 12)}).
      </span>
    )
  }
  return (
    <span className="hash hash-ok">
      Matches: {result.characters.toLocaleString('en-US')} characters, SHA-256 <span className="mono">{SOURCE.sha256.slice(0, 12)}</span>
    </span>
  )
}
