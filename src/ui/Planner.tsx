import { Fragment } from 'react'
import { formatLong, tileParts, type IsoDate } from '../core/civil.ts'
import { formatTime } from '../core/pacific.ts'
import { relative, type PlanItem } from '../core/plan.ts'
import { QUOTES } from '../law/quotes.ts'
import { Quote, Summary } from './Quote.tsx'

function DateTile({ date, letter }: { date: IsoDate | null; letter: boolean }) {
  if (!date && !letter) {
    return (
      <span className="tile tile-empty" aria-hidden="true">
        <span className="tile-day">?</span>
      </span>
    )
  }
  if (!date) {
    return (
      <span className="tile tile-empty" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" focusable="false">
          <rect x="3" y="5.5" width="18" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M3.8 7l8.2 6 8.2-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }
  const p = tileParts(date)
  return (
    <span className="tile" aria-hidden="true">
      <span className="tile-month">{p.month}</span>
      <span className="tile-day">{p.day}</span>
      <span className="tile-weekday">{p.weekday}</span>
    </span>
  )
}

function when(item: PlanItem): string {
  if (!item.date) return item.waitingFor ?? 'No set date'
  const base = formatLong(item.date)
  if (item.until) return `${base} to ${formatLong(item.until)}`
  if (item.time) return `${base}, ${formatTime(item.time)}`
  return base
}

export interface PlannerProps {
  items: PlanItem[]
  today: IsoDate
  selected: PlanItem['id']
  onSelect: (id: PlanItem['id']) => void
  /** Prefix for element ids, so two planners can share a page. */
  idPrefix: string
  /** Show only the first quote of each item (the hero keeps the window short). */
  firstQuoteOnly?: boolean
  /** Heading level for the detail title. */
  headingLevel?: 3 | 4
}

/** The dated checklist and the detail of the selected date, with the sentence of law it comes from. */
export function Planner({ items, today, selected, onSelect, idPrefix, firstQuoteOnly = false, headingLevel = 3 }: PlannerProps) {
  const Heading = headingLevel === 3 ? 'h3' : 'h4'
  const current = items.find((i) => i.id === selected) ?? items[0]!
  const detailId = `${idPrefix}-detail`
  return (
    <div className="planner" style={{ '--rows': items.length } as React.CSSProperties}>
      {items.map((item) => {
        const isSelected = item.id === current.id
        return (
          <Fragment key={item.id}>
            <button
              type="button"
              className={`plan-item who-${item.who}`}
              aria-pressed={isSelected}
              aria-controls={detailId}
              data-item={item.id}
              onClick={() => onSelect(item.id)}
            >
              <DateTile date={item.date} letter={item.id === 'ask'} />
              <span className="plan-text">
                <span className="plan-title">{item.title}</span>
                <span className="plan-meta">
                  <span className="who">{item.tag}</span>
                  {item.date ? <span className="rel">{relative(item.date, today)}</span> : null}
                  <span className="cites">{[...new Set(item.quotes.map((q) => QUOTES[q].cite))].join(' ')}</span>
                </span>
              </span>
            </button>
            {isSelected ? (
              <section className="plan-detail" id={detailId} aria-label={item.title}>
                <Heading className="detail-title">{item.title}</Heading>
                <p className={`detail-when${item.date ? '' : ' waiting'}`}>{when(item)}</p>
                {item.how ? (
                  <p className="detail-how">
                    <span className="how-label">How it is counted:</span> <span className="mono">{item.how}</span>
                  </p>
                ) : null}
                {item.notes.map((n, i) => (
                  <div key={i} className={`note note-${n.tone}`} role={n.tone === 'warn' ? 'alert' : undefined}>
                    <p>{n.text}</p>
                  </div>
                ))}
                <p className="law-says">The law says</p>
                {(firstQuoteOnly ? item.quotes.slice(0, 1) : item.quotes).map((q) => (
                  <Quote key={q} id={q} />
                ))}
                <Summary>{item.summary}</Summary>
              </section>
            ) : null}
          </Fragment>
        )
      })}
    </div>
  )
}
