import { usdExact } from './math'
import { setTracker, useTracker } from './storage'

type PlanKey = 'investingPercent' | 'goalTarget' | 'goalMonthly' | 'checkInDay'

function PlanField({ field, label, max, step = '0.01' }: { field: PlanKey; label: string; max: number; step?: string }) {
  const tracker = useTracker()
  return <label>{label}<input type="number" min="0" max={max} step={step}
    value={tracker[field] || ''} onChange={event => {
      const input = event.currentTarget
      if (!input.validity.valid) return
      const amount = input.value === '' ? 0 : input.valueAsNumber
      setTracker(state => ({ ...state, [field]: amount, updatedAt: new Date().toISOString() }))
    }} />
  </label>
}

export function InvestingPlan() {
  return <section className="panel" aria-labelledby="investing-title">
    <h2 id="investing-title">Automatic investing</h2>
    <div className="money-fields"><PlanField field="investingPercent" label="Income invested automatically (%)" max={100} /></div>
  </section>
}

export function FreedomPlan() {
  const { goalTarget, goalMonthly, checkInDay } = useTracker()
  const goalMonths = goalTarget && goalMonthly ? Math.ceil(Math.round(goalTarget * 100) / Math.round(goalMonthly * 100)) : null
  return <section className="panel" aria-labelledby="freedom-plan-title">
    <h2 id="freedom-plan-title">Cash goal and check-in plan</h2>
    <div className="money-fields">
      <PlanField field="goalTarget" label="Cash goal ($)" max={99999999} />
      <PlanField field="goalMonthly" label="Monthly amount for this goal ($)" max={99999999} />
      <PlanField field="checkInDay" label="Monthly check-in day (1 to 28)" max={28} step="1" />
    </div>
    {goalMonths !== null && <p className="fineprint">{usdExact.format(goalMonthly)} per month reaches {usdExact.format(goalTarget)} in about {goalMonths} {goalMonths === 1 ? 'month' : 'months'} from a $0 starting balance.</p>}
    {checkInDay > 0 && <p className="fineprint">Put a recurring 20-minute check-in on day {checkInDay} of each month.</p>}
  </section>
}
