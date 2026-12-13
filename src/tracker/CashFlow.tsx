import { useState } from 'react'
import type { PayFrequency } from '../services/trackerRepository'
import { AuditPair } from './AuditPair'
import { budgetRollups, groupTotal, legacyLines, monthlyPay, planAmounts, setAsides, walls } from './budget'
import { budgetTotals, usd } from './math'
import { setTracker, useTracker } from './storage'

const frequencies = { weekly: 'Weekly', biweekly: 'Bi-Weekly', monthly: 'Monthly' } as const

function InterviewField({ name, label, placeholder, value, onChange }: {
  name: string; label: string; placeholder: string; value: number; onChange: (value: number) => void
}) {
  const [answered, setAnswered] = useState(false)
  return <label className="interview-field">{label}
    <input name={name} type="number" min="0" max="99999999" step="1" inputMode="numeric" placeholder={placeholder}
      value={value || (answered ? 0 : '')} onChange={event => {
        const input = event.currentTarget
        const blank = input.value === '' && !input.validity.badInput
        if (!blank && (!Number.isFinite(input.valueAsNumber) || input.validity.rangeUnderflow || input.validity.rangeOverflow)) return
        setAnswered(!blank)
        onChange(blank ? 0 : Math.round(input.valueAsNumber))
      }} />
  </label>
}

export function CashFlow() {
  const state = useTracker()
  const { remaining, margin } = budgetTotals(state)
  const amounts = planAmounts(state)
  const legacy = legacyLines.filter(([key]) => key in amounts)

  function updatePay(amount: number, frequency: PayFrequency) {
    setTracker(current => ({ ...current, takeHomePerPay: amount, payFrequency: frequency,
      monthlyTakeHome: monthlyPay(amount, frequency), updatedAt: new Date().toISOString() }))
  }

  function updateLine(key: string, value: number) {
    setTracker(current => {
      const budgetLineAmounts = { ...planAmounts(current), [key]: value }
      return { ...current, budgetLineAmounts,
        budget: { ...current.budget, ...budgetRollups(budgetLineAmounts), updatedAt: new Date().toISOString() } }
    })
  }

  return <>
    <AuditPair title="Why use 4.33 weeks?" explanation={<>
      <p>A 52-week year divided by 12 months gives about 4.33 weeks per month. Most months have four weekly checks or two bi-weekly checks. In a typical year, four months have a fifth weekly check, and two months have a third bi-weekly check.</p>
      <p>We multiply weekly take-home by 4.33 and bi-weekly take-home by 4.33 ÷ 2. Monthly pay is used as entered. That gives you a steady planning estimate. Set some money aside in extra-paycheck months to help cover shorter ones, then enter the exact deposits in your monthly audit.</p>
    </>}>
      <section className="panel" aria-labelledby="cash-flow-title">
        <h2 id="cash-flow-title">Payday Map</h2>
        <p className="muted">Use your usual take-home pay after taxes and deductions. Budget amounts round to whole dollars.</p>
        <label className="interview-field">How often does your pay land?
          <select value={state.payFrequency} onChange={event => updatePay(state.takeHomePerPay ?? state.monthlyTakeHome, event.target.value as PayFrequency)}>
            {Object.entries(frequencies).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <InterviewField name="takeHomePerPay" label="How much lands in your account each payday?" placeholder="What is your take-home pay?" value={state.takeHomePerPay ?? state.monthlyTakeHome}
          onChange={amount => updatePay(amount, state.payFrequency)} />
        <div className="summary-line ledger-total" aria-live="polite"><span>Estimated monthly take-home</span><strong>{usd.format(state.monthlyTakeHome)}</strong></div>
      </section>
    </AuditPair>

    <h2 className="audit-group-heading">4 Walls Survival Expenses</h2>
    {walls.map(group => <AuditPair key={group.key} title={'What counts as ' + group.label.toLowerCase() + '?'} explanation={<p>{group.hint}</p>}>
      <BudgetGroup title={group.label} lines={group.lines} amounts={amounts} updateLine={updateLine} />
    </AuditPair>)}

    <h2 className="audit-group-heading">Set Asides</h2>
    {setAsides.map(group => <AuditPair key={group.key} title={group.label} explanation={<p>{group.hint}</p>}>
      <BudgetGroup title={group.label} lines={group.lines} amounts={amounts} updateLine={updateLine} />
    </AuditPair>)}

    {legacy.some(([key]) => amounts[key] > 0) && <AuditPair title="Move older totals into the new categories" explanation={<p>These amounts are from your previous budget. Move each amount into its new categories, then update its earlier total to $0 so it isn’t counted twice.</p>}>
      <BudgetGroup title="Amounts from your previous plan" lines={legacy} amounts={amounts} updateLine={updateLine} />
    </AuditPair>}

    <AuditPair title="Give each dollar a job" explanation={<><p>Plan for fun alongside essentials, debt, and saving. Your monthly margin is take-home pay less the four walls and planned fun.</p><p>Adjust your set asides until the unassigned amount is $0. A negative number means the plan assigns more money than comes in.</p></>}>
      <section className="panel" aria-labelledby="allocation-title">
        <h2 id="allocation-title">Planned Fun &amp; Budget Summary</h2>
        <InterviewField name="plannedFun" label="How much do you want to set aside for fun?" placeholder="What will you spend on fun?" value={state.budget.plannedFun} onChange={plannedFun => {
          setTracker(current => ({ ...current, budget: { ...current.budget, plannedFun, updatedAt: new Date().toISOString() } }))
        }} />
        <div className="debt-summary" aria-live="polite">
          <div><span>Four walls total</span><strong>{usd.format(state.budget.survival)}</strong></div>
          <div><span>Set asides total</span><strong>{usd.format(state.budget.shieldDebt + state.budget.sinkingFuture)}</strong></div>
          <div><span>Remaining Unassigned Dollars</span><strong className={remaining < 0 ? 'money-warning' : ''}>{usd.format(remaining)}</strong><span>Target $0</span></div>
          <div><span>Monthly Margin</span><strong>{usd.format(margin)}</strong></div>
        </div>
      </section>
    </AuditPair>
  </>
}

function BudgetGroup({ title, lines, amounts, updateLine }: {
  title: string; lines: ReadonlyArray<readonly [string, string]>; amounts: Record<string, number>;
  updateLine: (key: string, amount: number) => void
}) {
  return <section className="panel">
    <h3>{title}</h3>
    <div className="money-fields">{lines.map(([key, label]) => <InterviewField key={key} name={key}
      label={label + ' ($/month)'} placeholder="How much per month?" value={amounts[key] ?? 0}
      onChange={amount => updateLine(key, amount)} />)}</div>
    <div className="summary-line ledger-total"><span>Monthly subtotal</span><strong>{usd.format(groupTotal(lines, amounts))}</strong></div>
  </section>
}
