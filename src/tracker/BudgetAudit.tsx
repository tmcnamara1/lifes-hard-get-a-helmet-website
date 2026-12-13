import { useState, type FormEvent } from 'react'
import type { BudgetAudit } from '../services/trackerRepository'
import { auditScore, freezeBudget, planAmounts } from './budget'
import { budgetTotals, crashPadBalance, debtRemaining, monthKey, usdExact } from './math'
import { hysaBalance } from './progression'
import { setTracker, useTracker } from './storage'

const asMoney = usdExact.format

export function MonthlyBudgetAudit() {
  const state = useTracker()
  const now = new Date()
  const currentMonth = monthKey(now)
  const [selectedMonth, setSelectedMonth] = useState<string>()
  const month = selectedMonth ?? currentMonth
  const audit = state.budgetAudits[month]
  const availableMonths = [...new Set([currentMonth, ...Object.keys(state.budgetAudits)])].sort().reverse()
  const hasLegacyTotals = Object.entries(planAmounts(state)).some(([key, value]) => key.startsWith('legacy') && value > 0)
  const blocker = hasLegacyTotals ? 'Move your earlier totals into the itemized categories before saving the plan.' :
    budgetTotals(state).remaining !== 0 ? 'Assign every dollar in the budget before saving the monthly plan.' : ''
  const history = Object.values(state.budgetAudits).filter(item => item.reviewedAt !== null)
    .sort((a, b) => b.monthKey.localeCompare(a.monthKey))

  function savePlan() {
    setTracker(current => {
      if (month !== currentMonth || current.budgetAudits[month]?.reviewedAt || budgetTotals(current).remaining !== 0 ||
        Object.entries(planAmounts(current)).some(([key, value]) => key.startsWith('legacy') && value > 0)) return current
      const audit: BudgetAudit = {
        monthKey: month, plannedAt: new Date().toISOString(), reviewedAt: null,
        plannedIncome: current.monthlyTakeHome, actualIncome: null,
        lines: freezeBudget(current).map(line => ({ ...line, actual: null })), balances: null,
      }
      return { ...current, budgetAudits: { ...current.budgetAudits, [month]: audit } }
    })
  }

  return <section className="panel" aria-labelledby="budget-audit-title">
    <h2 id="budget-audit-title">Monthly Budget Audit</h2>
    <label className="audit-month">Which month are you reviewing?
      <select value={month} onChange={event => setSelectedMonth(event.currentTarget.value)}>
        {availableMonths.map(key => <option key={key} value={key}>
          {new Date(key + '-01T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </option>)}
      </select>
    </label>
    {audit ? <>
      {month === currentMonth && !audit.reviewedAt && <button type="button" className="text-link" disabled={Boolean(blocker)}
        onClick={savePlan}>Replace the saved plan with the current budget</button>}
      <AuditActuals key={audit.monthKey + audit.plannedAt} audit={audit} />
    </> : <>
      <p>Save your plan at the start of the month. It stays fixed for comparison when you enter what actually happened.</p>
      {blocker && <p className="fineprint">{blocker}</p>}
      <button type="button" className="button primary" disabled={Boolean(blocker)} onClick={savePlan}>Save this month’s plan</button>
    </>}
    {history.length > 0 && <div className="budget-history">
      <h3>Monthly history</h3>
      <table><thead><tr><th scope="col">Month</th><th scope="col">Spent</th><th scope="col">Set aside</th><th scope="col">Debt left</th></tr></thead>
        <tbody>{history.map(item => {
          const score = auditScore(item.lines)
          return <tr key={item.monthKey}><th scope="row">{item.monthKey}</th><td>{asMoney(score.actualSpending)}</td>
            <td>{asMoney(score.actualSavings)}</td><td>{item.balances ? asMoney(item.balances.debt) : 'Unavailable'}</td></tr>
        })}</tbody>
      </table>
    </div>}
  </section>
}

function AuditActuals({ audit }: { audit: BudgetAudit }) {
  const [showUnplanned, setShowUnplanned] = useState(false)
  const score = auditScore(audit.lines)

  const finished = audit.reviewedAt !== null
  const month = audit.monthKey

  function saveActuals(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const now = new Date()
    if (month > monthKey(now)) return
    setTracker(current => {
      const saved = current.budgetAudits[month]
      if (!saved) return current
      const lines = saved.lines.map(line => ({ ...line, actual: data.has(line.key) ? Number(data.get(line.key)) : line.actual ?? 0 }))
      const updated: BudgetAudit = {
        ...saved, lines, actualIncome: Number(data.get('actualIncome')), reviewedAt: now.toISOString(),
        balances: month === monthKey(now) ? { crashPad: crashPadBalance(current.accounts), debt: debtRemaining(current.debts), hysa: hysaBalance(current) } : saved.balances,
      }
      const reviewed = current.monthlyReviews[month] ?? []
      return { ...current, budgetAudits: { ...current.budgetAudits, [month]: updated },
        monthlyReviews: { ...current.monthlyReviews, [month]: [...new Set([...reviewed, 1])] } }
    })
  }

  return <>
    <p className="fineprint">Saved monthly take-home estimate: {asMoney(audit.plannedIncome)}.</p>
    <form className="audit-actuals" onSubmit={saveActuals}>
      <label>How much take-home pay actually landed this month?
        <input name="actualIncome" type="number" min="0" max="99999999" step="0.01" required placeholder="What actually came in?" defaultValue={audit.actualIncome ?? undefined} />
      </label>
      <label className="audit-checkbox"><input type="checkbox" checked={showUnplanned} onChange={event => setShowUnplanned(event.target.checked)} /> Show categories with no planned amount</label>
      <fieldset className="audit-line-list">
        <legend>What did you actually spend or set aside?</legend>
        {audit.lines.map(line => <label key={line.key} hidden={!showUnplanned && line.planned === 0 && (line.actual ?? 0) === 0}>
          <span>{line.label}<small>{line.kind === 'savings' ? 'Savings target' : 'Budget'} {asMoney(line.planned)}</small></span>
          <input name={line.key} type="number" min="0" max="99999999" step="0.01" inputMode="decimal"
            required={line.planned > 0} defaultValue={line.actual ?? undefined}
            placeholder={line.kind === 'savings' ? 'How much saved?' : 'How much spent?'} />
        </label>)}
      </fieldset>
      <button className="button primary">{finished ? 'Update saved audit' : 'Save monthly audit'}</button>
    </form>
    {finished && <div className="debt-summary audit-score" aria-live="polite">
      <div><span>Spending</span><strong>{asMoney(score.actualSpending)} / {asMoney(score.plannedSpending)}</strong>
        <span className={score.overBudget ? 'money-warning' : 'audit-win'}>{score.overBudget ? score.overBudget + (score.overBudget === 1 ? ' category over budget' : ' categories over budget') : 'All spending categories on budget'}</span></div>
      <div><span>Money set aside</span><strong>{asMoney(score.actualSavings)} / {asMoney(score.plannedSavings)}</strong>
        <span className={score.missedSavings ? 'money-warning' : score.plannedSavings ? 'audit-win' : undefined}>{score.missedSavings ? score.missedSavings + (score.missedSavings === 1 ? ' savings target missed' : ' savings targets missed') : score.plannedSavings ? 'All savings targets met' : 'No savings targets planned'}</span></div>
    </div>}
  </>
}
