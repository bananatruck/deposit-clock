import { useCallback, useRef, useState } from 'react'
import { QUOTES, type QuoteId } from '../law/quotes.ts'
import { OFFICIAL_URL, SOURCE } from '../law/source.ts'
import { HashStatus, useHashCheck } from './HashCheck.tsx'
import { HeroDemo } from './HeroDemo.tsx'
import { LawContext } from './law.tsx'
import { Quote, Summary } from './Quote.tsx'
import { StatuteDialog } from './StatuteDialog.tsx'
import { Tool } from './Tool.tsx'

const REPO = 'https://github.com/bananatruck/deposit-clock'

/** The rules in the How it works diagram, each opening the sentence it comes from. */
const RULES: [QuoteId, string][] = [
  ['inspectionWindow', 'lease end minus 14 days'],
  ['inspectionNotice', 'inspection minus 48 hours'],
  ['returnDeadline', 'move-out plus 21 days'],
  ['documentsRequest', 'statement plus 14 days'],
  ['documentsDue', 'request plus 14 days'],
  ['smallDeductions', 'deductions of $125 or less'],
]

function Arrow() {
  return (
    <svg className="arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function App({ today }: { today?: string }) {
  const [lawAt, setLawAt] = useState<QuoteId | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const hash = useHashCheck()

  const openLaw = useCallback((id: QuoteId, from: HTMLElement | null) => {
    opener.current = from
    setLawAt(id)
  }, [])
  const closeLaw = useCallback(() => {
    setLawAt(null)
    const back = opener.current
    opener.current = null
    if (back) requestAnimationFrame(() => back.focus())
  }, [])

  return (
    <LawContext.Provider value={openLaw}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <nav className="nav" aria-label="Main">
          <a className="wordmark" href="#top">
            <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect width="32" height="32" rx="8" fill="var(--accent)" />
              <circle cx="16" cy="16" r="9" fill="none" stroke="var(--ink)" strokeWidth="2.5" />
              <path d="M16 10v6l4 3" stroke="var(--ink)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </svg>
            Deposit Clock
          </a>
          <div className="nav-links">
            <a href="#how">How it works</a>
            <a href="#dates">Your dates</a>
            <a href="#limits">Limits</a>
          </div>
          <div className="nav-actions">
            <a className="quiet-link" href={REPO}>
              Source
            </a>
            <a className="button button-accent button-small" href="#dates">
              Work out my dates
            </a>
          </div>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-grid">
            <div className="hero-left">
              <p className="status-pill">For California renters. Runs in your browser.</p>
              <h1 id="hero-title">Know the day your deposit comes back</h1>
              <ul className="tags" aria-label="What it covers">
                <li>Initial inspection</li>
                <li>21-day return</li>
                <li>Receipts request</li>
                <li>Printable letter</li>
              </ul>
            </div>
            <div className="hero-right">
              <p>
                Enter your move-out date and a few lease facts. You get the deadlines of your deposit return, yours and your landlord’s, each next to the
                exact sentence of California law it comes from.
              </p>
              <a className="button button-accent" href="#dates">
                Work out my dates <Arrow />
              </a>
            </div>
          </div>
          <div className="hero-art">
            <div className="paint" aria-hidden="true" />
            <HeroDemo today={today} />
          </div>
        </section>

        <section className="facts" aria-label="Facts you can check">
          <div className="fact">
            <p className="fact-big">6 dates</p>
            <p>Worked out from yours, each shown with the sentence of section 1950.5 that sets it and the subdivision it is in.</p>
          </div>
          <div className="fact">
            <p className="fact-big">Word for word</p>
            <p>Every quote is a whole sentence of the official text, filed under the subdivision it names. A test checks each one.</p>
          </div>
          <div className="fact">
            <p className="fact-big">Checked here</p>
            <p>
              Your browser hashes the bundled text, with whitespace collapsed, and compares it with the record made when it was retrieved. <HashStatus result={hash} />
            </p>
          </div>
          <div className="fact">
            <p className="fact-big">Nothing sent</p>
            <p>No server, no account, no tracking. Your dates stay in this tab and are gone when you close it.</p>
          </div>
        </section>

        <section className="how" id="how" aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className="how-panel">
            <li className="how-step">
              <span className="how-num" aria-hidden="true">1</span>
              <h3>You enter your dates</h3>
              <p>Move-out day and lease end. Later, the day the statement arrives and the day your request reaches the landlord.</p>
            </li>
            <li className="how-step">
              <span className="how-num" aria-hidden="true">2</span>
              <h3>One sentence of law per rule</h3>
              <ul className="rule-list">
                {RULES.map(([id, text]) => (
                  <li key={id}>
                    <button type="button" className="rule-button" onClick={(e) => openLaw(id, e.currentTarget)}>
                      <span className="cite">{QUOTES[id].cite}</span> {text}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="hint">Press a rule to read its sentence in the full section.</p>
            </li>
            <li className="how-step">
              <span className="how-num" aria-hidden="true">3</span>
              <h3>A dated checklist and a letter</h3>
              <p>Each date opens its sentence in the full section. The letter asks for the inspection, and you send it yourself.</p>
            </li>
          </ol>
        </section>

        <section className="proof" aria-labelledby="proof-1">
          <div className="proof-text">
            <h2 id="proof-1">Every date opens its sentence</h2>
            <p>
              The deposit deadline is not a rule of thumb here. It is the 21 calendar days in (h)(1), shown with the sentence that sets
              it. Press “Show in the full section” to see it in place, highlighted, in the whole of section 1950.5.
            </p>
          </div>
          <div className="proof-live">
            <Quote id="returnDeadline" />
          </div>
        </section>

        <section className="proof proof-flip" aria-labelledby="proof-2">
          <div className="proof-text">
            <h2 id="proof-2">The official text, and which version</h2>
            <p>
              The section was copied from the official California Legislative Information page on {SOURCE.retrieved}. It is{' '}
              {SOURCE.versionLabel}, as the page’s history note says. The file ships with the app unchanged.
            </p>
          </div>
          <div className="proof-live provenance">
            <p className="mono small">{SOURCE.history}</p>
            <p>
              <HashStatus result={hash} />
            </p>
            <p>
              <a href={OFFICIAL_URL} target="_blank" rel="noreferrer">
                Read section 1950.5 on leginfo.legislature.ca.gov
              </a>
            </p>
          </div>
        </section>

        <section className="example" aria-labelledby="example-title">
          <h2 id="example-title">A scenario: Ana’s May move-out</h2>
          <div className="example-body">
            <p>
              Ana is a third-year student, written for this app; she is not a real person. Her lease ends Monday, May 31, 2027, and she
              hands back the keys on Saturday, May 29. A friend tells her the landlord has “about three weeks”.
            </p>
            <p>
              Deposit Clock gives her more than one date. She can ask for an inspection on or after May 17, and she picks May 20 at 10
              am, so written notice is due by May 18 at 10 am. Her deposit is due back by Saturday, June 19.
            </p>
            <p>
              On June 14 a statement arrives keeping $120 for cleaning, with no receipts. At $125 or less, receipts do not have to come
              with it, but she has until June 28 to ask for them. She hands in the request on June 16, so the landlord has until June 30.
            </p>
            <p className="hint">Her dates are loaded in the tool below as the sample, each with the sentence of law it comes from.</p>
          </div>
        </section>

        <section className="tool-section" id="dates" aria-labelledby="dates-title" tabIndex={-1}>
          <h2 id="dates-title">Work out your dates</h2>
          <p className="section-sub">Change the sample dates to yours. Everything is computed in this tab.</p>
          <Tool today={today} />
        </section>

        <section className="limits" id="limits" aria-labelledby="limits-title">
          <h2 id="limits-title">What this is not</h2>
          <div className="limits-grid">
            <div>
              <p className="limits-lead">This is not legal advice.</p>
              <p>
                Deposit Clock counts days from the dates you enter and shows the sentences of California Civil Code section 1950.5
                they come from. It does not know your lease, your landlord or your situation, and it does not tell you what to do.
                For advice, talk to a tenant rights organization or a lawyer.
              </p>
              <p>
                It quotes {SOURCE.versionLabel}. If the Legislature changes the section, the app does not know.{' '}
                <a href={OFFICIAL_URL} target="_blank" rel="noreferrer">
                  Check the official page
                </a>
                .
              </p>
              <Quote id="scope" />
              <Summary>The section covers deposits on homes people live in, not commercial leases.</Summary>
            </div>
            <div>
              <p className="limits-lead">What it does not cover</p>
              <ul className="not-covered">
                <li>City or county rules, such as local rent ordinances, which can add to the state law.</li>
                <li>Commercial leases.</li>
                <li>Disputes, bad faith claims, damages under (m), and anything about going to court.</li>
                <li>Small claims court and how to file there.</li>
                <li>The rules for service members in (c)(4) and (c)(5)(B).</li>
                <li>Returning a deposit electronically: (h)(1)(A)(ii) has rules for it, which the app does not explain.</li>
                <li>Several adult tenants in one unit under (h)(1)(C), and waivers under (h)(4)(B).</li>
                <li>A sale or transfer of the building under (i) to (l), and tenancies ended under Code of Civil Procedure section 1161.</li>
                <li>Whether a deadline moves when it falls on a weekend or holiday. The app counts calendar days only.</li>
                <li>How much deposit a landlord may ask for at the start of a lease.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="band" aria-labelledby="band-title">
          <h2 id="band-title">Move out with your dates in hand</h2>
          <a className="button button-ink" href="#dates">
            Work out my dates <Arrow />
          </a>
        </section>
      </main>

      <footer className="footer">
        <div>
          <p className="wordmark-small">Deposit Clock</p>
          <p className="hint">Built by Keshav Jindal for Syntax Hacks 2026, with AI coding agents he directed, during the event.</p>
        </div>
        <ul className="footer-links">
          <li>
            <a href={REPO}>Source code</a>
          </li>
          <li>
            <a href={`${REPO}#how-it-was-made`}>How it was made</a>
          </li>
          <li>
            <a href={`${REPO}/blob/main/LICENSE`}>MIT licence</a>
          </li>
          <li>
            <a href={`${REPO}/blob/main/THIRD_PARTY_NOTICES.md`}>Third-party notices</a>
          </li>
          <li>
            <a href={`${REPO}/blob/main/law/SOURCE.md`}>Where the law text comes from</a>
          </li>
        </ul>
      </footer>

      <StatuteDialog quoteId={lawAt} onClose={closeLaw} />
    </LawContext.Provider>
  )
}
