import type { PayFrequency, TrackerState } from '../services/trackerRepository'

export const walls = [
  { key: 'housing', label: 'Housing', hint: 'Rent or mortgage, required condo or HOA dues, and any property tax or home insurance you pay separately.', lines: [['rent', 'Rent or mortgage'], ['housingOther', 'Other required housing costs']] },
  { key: 'utilities', label: 'Utilities', hint: 'Use a typical month for electricity, gas, water, trash, basic internet, and phone service.', lines: [['electricGas', 'Electricity and gas'], ['waterTrash', 'Water and trash'], ['phoneInternet', 'Basic phone and internet']] },
  { key: 'food', label: 'Groceries', hint: 'Count groceries and basic household supplies. Put restaurant meals and delivery in Planned Fun.', lines: [['groceries', 'Groceries'], ['household', 'Basic household supplies']] },
  { key: 'transport', label: 'Essential transportation', hint: 'Include the travel you need for work and daily life. Count a required car payment here or under Debt payments, once.', lines: [['fuelTransit', 'Fuel or transit'], ['carPayment', 'Required vehicle payment'], ['carInsurance', 'Vehicle insurance'], ['travelOther', 'Other essential transportation']] },
] as const

export const setAsides = [
  { key: 'shield', label: 'Crash Pad & debt', hint: 'Plan what you will transfer to emergency savings and what you will pay toward debts outside the four walls.', lines: [['emergency', 'Emergency savings'], ['debtPayments', 'Debt payments outside the four walls']] },
  { key: 'future', label: 'Upcoming expenses & goals', hint: 'Set aside a little each month for costs you can see coming and for things you want to pay for in cash.', lines: [['annualBills', 'Annual bills and renewals'], ['repairs', 'Planned repairs or maintenance'], ['cashGoals', 'Cash goals'], ['otherSavings', 'Other planned savings']] },
] as const

export const legacyLines = [
  ['legacySurvival', 'Earlier essentials total'],
  ['legacyShieldDebt', 'Earlier emergency savings and debt total'],
  ['legacyFuture', 'Earlier upcoming costs and goals total'],
] as const

const savingsKeys = new Set(['emergency', 'annualBills', 'repairs', 'cashGoals', 'otherSavings'])
const categories = [...walls, ...setAsides].flatMap(group => group.lines.map(([key, label]) => ({
  key, label, kind: savingsKeys.has(key) ? 'savings' as const : 'spending' as const,
})))

function moneySum(values: number[]) {
  return values.reduce((sum, value) => sum + Math.round(value * 100), 0) / 100
}

export function monthlyPay(takeHome: number, frequency: PayFrequency) {
  const dollars = Math.round(takeHome)
  const estimate = frequency === 'weekly' ? dollars * 433 / 100 : frequency === 'biweekly' ? dollars * 433 / 200 : dollars
  return Math.round(estimate)
}

export function planAmounts(state: TrackerState): Record<string, number> {
  if (state.budgetLineAmounts) return state.budgetLineAmounts
  const { survival, shieldDebt, sinkingFuture } = state.budget
  return {
    ...(survival > 0 ? { legacySurvival: survival } : {}),
    ...(shieldDebt > 0 ? { legacyShieldDebt: shieldDebt } : {}),
    ...(sinkingFuture > 0 ? { legacyFuture: sinkingFuture } : {}),
  }
}

export function groupTotal(lines: ReadonlyArray<readonly [string, string]>, amounts: Record<string, number>) {
  return lines.reduce((sum, [key]) => sum + Math.round(amounts[key] ?? 0), 0)
}

export function budgetRollups(amounts: Record<string, number>) {
  return {
    survival: walls.reduce((sum, group) => sum + groupTotal(group.lines, amounts), Math.round(amounts.legacySurvival ?? 0)),
    shieldDebt: groupTotal(setAsides[0].lines, amounts) + Math.round(amounts.legacyShieldDebt ?? 0),
    sinkingFuture: groupTotal(setAsides[1].lines, amounts) + Math.round(amounts.legacyFuture ?? 0),
  }
}

export function normalizeWorkingBudget(state: TrackerState): TrackerState {
  // Round individual plan lines first so the visible inputs and their totals stay in sync.
  const budgetLineAmounts = state.budgetLineAmounts
    ? Object.fromEntries(Object.entries(state.budgetLineAmounts).map(([key, amount]) => [key, Math.round(amount)]))
    : null
  const takeHomePerPay = state.takeHomePerPay === null ? null : Math.round(state.takeHomePerPay)
  return {
    ...state,
    takeHomePerPay,
    monthlyTakeHome: takeHomePerPay === null ? Math.round(state.monthlyTakeHome) : monthlyPay(takeHomePerPay, state.payFrequency),
    budgetLineAmounts,
    budget: {
      ...state.budget,
      ...budgetRollups(budgetLineAmounts ?? planAmounts(state)),
      plannedFun: Math.round(state.budget.plannedFun),
    },
  }
}

export function freezeBudget(state: TrackerState) {
  const amounts = planAmounts(state)
  return [
    ...categories.map(category => ({ ...category, planned: amounts[category.key] ?? 0 })),
    { key: 'fun', label: 'Planned Fun', kind: 'spending' as const, planned: state.budget.plannedFun },
  ]
}

export function auditScore(lines: { kind: 'savings' | 'spending'; planned: number; actual: number | null }[]) {
  const spending = lines.filter(line => line.kind === 'spending')
  const savings = lines.filter(line => line.kind === 'savings')
  return {
    plannedSpending: moneySum(spending.map(line => line.planned)),
    actualSpending: moneySum(spending.map(line => line.actual ?? 0)),
    plannedSavings: moneySum(savings.map(line => line.planned)),
    actualSavings: moneySum(savings.map(line => line.actual ?? 0)),
    overBudget: spending.filter(line => line.actual !== null && line.actual > line.planned).length,
    missedSavings: savings.filter(line => line.actual !== null && line.actual < line.planned).length,
  }
}
