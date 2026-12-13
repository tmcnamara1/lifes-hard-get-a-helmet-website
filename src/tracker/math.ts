import type { CashAccount, Debt, Leak, TrackerState } from '../services/trackerRepository'

export const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const usdExact = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const cents = (value: number) => Math.round(value * 100)

export function budgetTotals({ monthlyTakeHome, budget }: TrackerState) {
  const margin = monthlyTakeHome - budget.survival - budget.plannedFun
  return { margin, remaining: margin - budget.shieldDebt - budget.sinkingFuture }
}

export function crashPadBalance(accounts: CashAccount[]) {
  return accounts.reduce((sum, account) => sum + (account.accountType === 'Crash Pad' ? cents(account.balance) : 0), 0) / 100
}

export function debtRemaining(debts: Debt[]) {
  return debts.reduce((sum, debt) => sum + cents(debt.currentBalance), 0) / 100
}

export function leakTotals(leaks: Leak[]) {
  let reclaimed = 0
  let cut = 0
  for (const leak of leaks) {
    if (leak.status === 'Cut') {
      cut++
      reclaimed += cents(leak.monthlyCost)
    } else if (leak.status === 'Downgrade') {
      reclaimed += cents(leak.monthlyCost) - cents(leak.downgradedCost)
    }
  }
  return { monthly: reclaimed / 100, annual: reclaimed * 12 / 100, cut }
}

export function projectSnowball(debts: Debt[], extra: number) {
  const balances = debts.filter(debt => debt.currentBalance > 0)
    .sort((a, b) => a.currentBalance - b.currentBalance)
    .map(debt => ({ ...debt, cents: Math.round(debt.currentBalance * 100), minimumCents: Math.round(debt.minPayment * 100) }))
  const budget = balances.reduce((sum, debt) => sum + debt.minimumCents, Math.round(extra * 100))
  let interest = 0
  if (!balances.length) return { months: 0, interest }

  for (let month = 1; month <= 600; month++) {
    let available = budget
    for (const debt of balances) {
      const fee = Math.round(debt.cents * debt.apr / 1200)
      interest += fee
      debt.cents += fee
      const payment = Math.min(debt.cents, debt.minimumCents)
      debt.cents -= payment
      available -= payment
    }
    for (const debt of balances) {
      const payment = Math.min(debt.cents, available)
      debt.cents -= payment
      available -= payment
    }
    if (balances.every(debt => debt.cents === 0)) return { months: month, interest: interest / 100 }
  }
  return { months: null, interest: null }
}

export function installmentInterest(amount: number, apr: number, months: number) {
  const monthlyRate = apr / 1200
  if (monthlyRate === 0) return 0
  const payment = amount * monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate))
  return Math.max(0, payment * months - amount)
}

export function monthKey(date: Date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0')
}

export function checkInStreak(checkIns: string[], now = new Date()) {
  const cursor = new Date(now.getFullYear(), now.getMonth(), 1)
  if (!checkIns.includes(monthKey(cursor))) cursor.setMonth(cursor.getMonth() - 1)
  let streak = 0
  while (checkIns.includes(monthKey(cursor))) {
    streak++
    cursor.setMonth(cursor.getMonth() - 1)
  }
  return streak
}
