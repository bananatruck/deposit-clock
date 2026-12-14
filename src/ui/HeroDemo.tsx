import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { localToday } from '../core/civil.ts'
import { buildPlan, type ItemId } from '../core/plan.ts'
import { SAMPLE_INPUTS } from '../core/sample.ts'
import SpotlightCard from '../vendor/react-bits/SpotlightCard.tsx'
import { LawContext, useOpenLaw, type OpenLaw } from './law.tsx'
import { useReducedMotion, useWideLayout } from './motion.ts'
import { Planner } from './Planner.tsx'

/** The walkthrough visits the dates that the section sets, one after another. */
export const WALK: ItemId[] = ['windowOpens', 'noticeBy', 'fixPeriod', 'depositDue', 'requestBy', 'documentsDue']
export const STEP_MS = 4200

/** The real planner on Ana's sample dates, stepping through them until paused. */
export function HeroDemo({ today = localToday() }: { today?: string }) {
  const plan = useMemo(() => buildPlan(SAMPLE_INPUTS), [])
  const reduced = useReducedMotion()
  const wide = useWideLayout()
  const still = reduced || !wide
  const [selected, setSelected] = useState<ItemId>('depositDue')
  const [paused, setPaused] = useState(false)
  const playing = !still && !paused
  // Opening the full section from the hero pauses the walkthrough, so the detail holding the button that
  // opened it stays on the page and focus can go back to that button when the section closes.
  const openLaw = useOpenLaw()
  const openLawPaused = useCallback<OpenLaw>(
    (id, opener) => {
      setPaused(true)
      openLaw(id, opener)
    },
    [openLaw],
  )

  // data-walkthrough says whether the step timer is installed ("running") or not ("stopped"); it is set
  // where the timer is, so a test that controls the clock can wait for it before advancing time.
  const bodyRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const body = bodyRef.current
    if (!playing) {
      body?.setAttribute('data-walkthrough', 'stopped')
      return
    }
    const timer = window.setInterval(() => {
      setSelected((current) => WALK[(WALK.indexOf(current) + 1) % WALK.length]!)
    }, STEP_MS)
    body?.setAttribute('data-walkthrough', 'running')
    return () => {
      window.clearInterval(timer)
      body?.setAttribute('data-walkthrough', 'stopped')
    }
  }, [playing])

  return (
    <SpotlightCard className="window" theme="light" spotlightColor="#e0a526" intensity={0.5} spotlightSize={420} borderGlow={0.4}>
      <div className="window-bar">
        <span className="window-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="window-title">Sample: Ana’s move-out (a scenario, not a real renter)</span>
        {still ? null : (
          <button type="button" className="pill pill-quiet" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? 'Play the walkthrough' : 'Pause the walkthrough'}
          </button>
        )}
      </div>
      <div className="window-body" ref={bodyRef}>
        <LawContext.Provider value={openLawPaused}>
          <Planner
            items={plan.items}
            today={today}
            selected={selected}
            onSelect={(id) => {
              setPaused(true)
              setSelected(id)
            }}
            idPrefix="hero"
            firstQuoteOnly
          />
        </LawContext.Provider>
      </div>
    </SpotlightCard>
  )
}
