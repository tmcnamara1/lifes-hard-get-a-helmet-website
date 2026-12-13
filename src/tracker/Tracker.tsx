import { useState } from 'react'
import { Check, Lock, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { steps } from '../content/steps'
import { CashAccounts, CrashPad } from './CashAccounts'
import { CashFlow } from './CashFlow'
import { AuditPair } from './AuditPair'
import { MonthlyBudgetAudit } from './BudgetAudit'
import { CheckIns } from './CheckIns'
import { DebtBoard } from './DebtBoard'
import { Leaks } from './Leaks'
import { MonthlyReview, firstPendingReview } from './MonthlyReview'
import { budgetTotals, installmentInterest, monthKey, usd, usdExact } from './math'
import { completionBlocker, hysaBalance, lastStep, nextUnlockedStep, trackerStepPath } from './progression'
import { StepGuide, getStepGuide } from './StepGuide'
import { FreedomPlan, InvestingPlan } from './StepPlans'
import { setTracker, useTracker } from './storage'

export function Tracker() {
  const state = useTracker()
  const [params] = useSearchParams()
  const { stepNumber } = useParams()
  const unlocked = nextUnlockedStep(state)
  const requested = Number(stepNumber ?? params.get('step'))
  const step = steps.find(item => item.number === requested)

  if (!stepNumber || !step) {
    const firstReview = firstPendingReview(state, monthKey(new Date()))
    return <Navigate to={trackerStepPath(step?.number ?? firstReview ?? unlocked)} replace />
  }

  const locked = step.number > unlocked
  const guide = getStepGuide(step.number)
  return <div className="wrap page tracker-page">
    <nav className="step-nav" aria-label="Tracker steps">
      {steps.map(item => {
        const isLocked = item.number > unlocked
        const completed = item.number <= state.completedThrough
        return <Link key={item.number} to={trackerStepPath(item.number)} className={isLocked ? 'step-locked' : undefined}
          aria-current={step.number === item.number ? 'page' : undefined}>
          {completed && <Check size={15} aria-hidden="true" />}{isLocked && <Lock size={14} aria-hidden="true" />}
          Step {item.number}{isLocked && <span className="sr-only"> (locked)</span>}{completed && <span className="sr-only"> (complete)</span>}
        </Link>
      })}
    </nav>
    <h1 tabIndex={-1}>Step {step.number} · {step.title}</h1>
    <p className="lede">{guide.intro}</p>
    <p className="privacy-note"><ShieldCheck size={20} aria-hidden="true" /><span><strong>Privacy First:</strong> Use nicknames only. Never enter real bank names or account numbers.</span></p>
    {step.number === 1 ? <RealityAudit /> : <div className="step-layout">
      <StepGuide step={step.number} />
      <div className="step-data">
        {locked ? <>
          <section className="panel locked-preview" aria-labelledby="lock-title">
            <h2 id="lock-title"><Lock size={20} aria-hidden="true" /> Step {step.number} is locked</h2>
            <p>Complete Step {step.number - 1}, {steps[step.number - 2].title}, to unlock editing.</p>
            <Link className="button primary" to={trackerStepPath(unlocked)}>Continue Step {unlocked}</Link>
          </section>
          <fieldset disabled className="locked-step-tools" aria-label={'Step ' + step.number + ' read-only preview'}>
            <StepData key={step.number} step={step.number} />
          </fieldset>
        </> : <>
          <StepData key={step.number} step={step.number} />
          <MonthlyReview step={step.number} />
          <StepCompletion key={'completion-' + step.number} step={step.number} />
        </>}
      </div>
    </div>}
  </div>
}

function RealityAudit() {
  return <div className="reality-audit">
    <CashFlow />
    <AuditPair title="Which debts belong in the audit?" explanation={<p>List non-mortgage debts, such as cards, car loans, and student loans. Use the balance, annual percentage rate (APR), and minimum payment from your current statement. You’ll use the same records in Step 3.</p>}>
      <DebtBoard inventory />
    </AuditPair>
    <AuditPair title="How to check your progress" explanation={<><p>Record what you actually spent and the transfers you actually made. Enter unplanned spending if it occurred. An over-budget category or missed savings transfer shows what to adjust next month.</p><p>Review your statements and enter the amounts yourself. Working through the numbers by hand helps you remember them and spot changes.</p></>}>
      <MonthlyBudgetAudit />
    </AuditPair>
    <AuditPair title="When can I start Step 2?" explanation={<p>Finish listing income, expenses, and debts, then assign the full month’s income. You can complete Step 1 before the month ends and come back to compare the plan with your actual spending and saving.</p>}>
      <StepCompletion step={1} />
    </AuditPair>
  </div>
}

function StepData({ step }: { step: number }) {
  switch (step) {

    case 2: return <><CashAccounts /><CrashPad /></>
    case 3: return <><DebtBoard /><Leaks /></>
    case 4: return <><EmergencyReserve /><CashAccounts reserve /></>
    case 5: return <><InvestingPlan /><Compounding /></>
    case 6: return <><FreedomPlan /><CheckIns /></>
    default: return null
  }
}

function EmergencyReserve() {
  const state = useTracker()
  const essential = state.budget.survival
  return <section className="panel" aria-labelledby="armor-title">
    <h2 id="armor-title">Emergency Reserve</h2>
    <div className="debt-summary"><div><span>Tracked high-yield savings</span><strong>{usdExact.format(hysaBalance(state))}</strong></div>
      <div><span>3–6 months of survival expenses</span><strong>{essential ? usd.format(essential * 3) + ' – ' + usd.format(essential * 6) : 'Set survival expenses in Step 1'}</strong></div>
    </div>
  </section>
}

function StepCompletion({ step }: { step: number }) {
  const state = useTracker()
  const [confirmed, setConfirmed] = useState(false)
  const blocked = completionBlocker(state, step)
  const remaining = step === 1 ? budgetTotals(state).remaining : 0
  const budgetUnbalanced = step === 1 && remaining !== 0
  if (step <= state.completedThrough) return <section className="panel step-completion">
    <h2><Check size={20} aria-hidden="true" /> Step {step} complete</h2>
    {step === 1 && <BudgetConfirmationTotal remaining={remaining} complete />}
    {step < lastStep && <Link className="button primary" to={trackerStepPath(step + 1)}>Continue to Step {step + 1}</Link>}
  </section>

  return <section className="panel step-completion" aria-labelledby="completion-title">
    <h2 id="completion-title">Complete Step {step}</h2>
    {step === 1 ? <BudgetConfirmationTotal remaining={remaining} /> : blocked && <p className="muted" aria-live="polite">{blocked}</p>}
    <label className="step-confirm"><input type="checkbox" checked={confirmed && !budgetUnbalanced} disabled={budgetUnbalanced} aria-describedby={step === 1 ? "budget-confirmation-total" : undefined} onChange={event => setConfirmed(event.target.checked)} />{getStepGuide(step).confirm}</label>
    <button className="button primary" disabled={!confirmed || Boolean(blocked)} onClick={() => {
      if (!confirmed) return
      setTracker(previous => {
        if (previous.completedThrough !== step - 1 || completionBlocker(previous, step)) return previous
        return { ...previous, completedThrough: step, currentStep: Math.min(step + 1, lastStep), updatedAt: new Date().toISOString() }
      })
    }}>Mark Step {step} complete</button>
  </section>
}

function BudgetConfirmationTotal({ remaining, complete = false }: { remaining: number; complete?: boolean }) {
  return <div id="budget-confirmation-total" className="budget-confirmation-total" aria-live="polite" aria-atomic="true">
    <div className="summary-line">
      <span>Remaining unassigned dollars</span>
      <strong className={remaining !== 0 ? 'money-warning' : undefined}>{usd.format(remaining)}</strong>
    </div>
    <p><strong>All dollars need to have a job.</strong></p>
    {remaining > 0 && <p>Remaining to assign: {usd.format(remaining)}. Give it a budget category or set-aside.</p>}
    {remaining < 0 && <p>Over-assigned by {usd.format(Math.abs(remaining))} — trim {usd.format(Math.abs(remaining))} to balance.</p>}
    {remaining === 0 && <p>{complete ? 'Balanced at $0.' : 'Balanced at $0 — ready to confirm.'}</p>}
  </div>
}

const sliders = [
  ['amount', 'Starting amount', 500, 50000, 100],
  ['apr', 'Loan APR', 0, 40, 0.25],
  ['months', 'Loan term', 6, 84, 1],
  ['growth', 'Illustrative annual return', 0, 15, 0.25],
] as const

function Compounding() {
  const { scenario } = useTracker()
  const interest = installmentInterest(scenario.amount, scenario.apr, scenario.months)
  const values = [10, 20, 30].map(year => ({ year, value: scenario.amount * (1 + scenario.growth / 100) ** year }))
  const max = Math.max(interest, ...values.map(item => item.value))
  return <section className="panel" aria-labelledby="compounding-title">
    <h3 id="compounding-title">Two-Way Compounding</h3>
    <p className="muted">Compare borrowing the amount with investing the same lump sum.</p>
    <div className="sliders">{sliders.map(([key, label, min, maxValue, step]) => <label key={key}>
      <span className="summary-line">{label}<output>{key === 'amount' ? usd.format(scenario[key]) : scenario[key] + (key === 'months' ? ' months' : '%')}</output></span>
      <input type="range" min={min} max={maxValue} step={step} value={scenario[key]} onChange={event => {
        const value = event.target.valueAsNumber
        setTracker(state => ({ ...state, scenario: { ...state.scenario, [key]: value } }))
      }} />
    </label>)}</div>
    <div className="compound-results">
      <div><h4>Finance it</h4><div className="summary-line"><span>Total loan interest</span><strong>{usdExact.format(interest)}</strong></div><progress className="interest-bar" value={interest} max={max} aria-label="Total loan interest on shared chart scale" /></div>
      <div><h4>Invest it</h4>{values.map(({ year, value }) => <div key={year}><div className="summary-line"><span>{year} years</span><strong>{usd.format(value)}</strong></div><progress value={value} max={max} aria-label={year + '-year projected value on shared chart scale'} /></div>)}</div>
    </div>
    <p className="fineprint">Fixed-rate loan with monthly payments. Investing assumes annual compounding, zero additional contributions, and a hypothetical constant return before taxes, fees, and inflation. Investment values include the starting amount. Actual returns vary.</p>
  </section>
}

