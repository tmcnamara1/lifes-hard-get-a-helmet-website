import type { TrackerState } from '../services/trackerRepository'
import { budgetTotals, crashPadBalance, debtRemaining } from './math'

export const lastStep = 6
export const trackerStepPath = (step: number) => '/tracker/step/' + step

export function nextUnlockedStep(state: TrackerState) {
  return Math.min(lastStep, state.completedThrough + 1)
}

export function hysaBalance(state: TrackerState) {
  return state.accounts.reduce((sum, account) => sum + (account.accountType === 'HYSA' ? Math.round(account.balance * 100) : 0), 0) / 100
}

export function completionBlocker(state: TrackerState, step: number) {
  switch (step) {
    case 1:
      return budgetTotals(state).remaining !== 0 ? 'Assign every dollar in your 30-day budget before continuing.' : ''
    case 2:
      return crashPadBalance(state.accounts) < 2000 ? 'Record at least $2,000 in a Crash Pad account.' : ''
    case 3:
      return debtRemaining(state.debts) > 0 ? 'Bring all non-mortgage balances to $0 before continuing.' : ''
    case 4:
      if (state.budget.survival <= 0) return 'Enter your monthly essentials in Step 1 so the tracker can calculate your target.'
      return Math.round(hysaBalance(state) * 100) < Math.round(state.budget.survival * 100) * 3 ? 'Record at least three months of essential expenses in your high-yield savings account.' : ''
    case 5:
      return state.investingPercent < 15 ? 'Enter an automated investing rate of at least 15%.' : ''
    case 6:
      return !state.goalTarget || !state.goalMonthly || !state.checkInDay ? 'Enter a goal amount, monthly savings amount, and recurring check-in day.' : ''
    default:
      return 'Choose a tracker step.'
  }
}
