import { CalendarCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { monthKey } from './math'
import { nextUnlockedStep, trackerStepPath } from './progression'
import { setTracker, useTracker } from './storage'

const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const prompts = [
  'Compare this month’s budget with your actual spending and savings.',
  'Look up your current cash balances and update your Crash Pad balance and shield mode.',
  'Update changed balances, rates, and payments from your statements. Review recurring expenses you can cut or downgrade.',
  'Update your emergency savings balance and compare it with your current essential expenses.',
  'Check what is currently set to invest automatically and update the rate if it changed.',
  'Review your cash goal and savings amount. Check the date of your next money appointment.',
]

export function firstPendingReview(state: ReturnType<typeof useTracker>, key: string) {
  const reviewed = state.monthlyReviews[key] ?? []
  return Array.from({ length: nextUnlockedStep(state) }, (_, index) => index + 1)
    .find(step => step === 1 ? !state.budgetAudits[key]?.reviewedAt : !reviewed.includes(step))
}

export function MonthlyReview({ step }: { step: number }) {
  const state = useTracker()
  const now = new Date()
  const key = monthKey(now)
  const reviewed = state.monthlyReviews[key] ?? []
  const done = reviewed.includes(step)
  const next = firstPendingReview(state, key)


  return <section className="panel monthly-review" aria-labelledby="monthly-review-title">
    <h2 id="monthly-review-title">{monthLabel.format(now)} manual review</h2>
    <p>{prompts[step - 1]} Manually checking and entering your numbers each month helps you remember them and spot what changed.</p>
    <div className="actions">
      <button className="button secondary" disabled={done} onClick={() => {
        const month = monthKey(new Date())
        setTracker(previous => {
          const reviewedSteps = previous.monthlyReviews[month] ?? []
          if (step > nextUnlockedStep(previous) || reviewedSteps.includes(step)) return previous
          return { ...previous, monthlyReviews: { ...previous.monthlyReviews, [month]: [...reviewedSteps, step] } }
        })
      }}><CalendarCheck size={17} />{done ? 'Reviewed this month' : 'I checked this step for this month'}</button>
      {done && next !== undefined && <Link className="text-link" to={trackerStepPath(next)}>Review Step {next}</Link>}
    </div>
  </section>
}
