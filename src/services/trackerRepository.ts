import { normalizeWorkingBudget } from '../tracker/budget'

export const accountTypes = ['Checking', 'Crash Pad', 'HYSA'] as const
export const leakStatuses = ['Cut', 'Keep', 'Downgrade'] as const
export const shieldModes = ['Active', 'Recharge Mode'] as const
export const accountNicknames = ['Main Checking', 'Bills Checking', 'Spending Checking', 'Crash Pad', 'Backup Cash', 'Rainy Day', 'Savings', 'Future Fund', 'Cash Reserve'] as const
export const debtNicknames = ['Blue Card', 'Green Card', 'Red Card', 'Credit Card', 'Car Loan', 'Student Loan', 'Personal Loan', 'Medical Debt', 'Other Debt'] as const
export const leakNicknames = ['Coffee Runs', 'Takeout', 'Delivery Fees', 'Work Lunches', 'Streaming', 'Subscriptions', 'Memberships', 'Shopping', 'Convenience Fees', 'Other Leak'] as const

export interface CashAccount {
  id: string
  nickname: typeof accountNicknames[number]
  accountType: typeof accountTypes[number]
  balance: number
  updatedAt: string
}

export interface Leak {
  id: string
  nickname: typeof leakNicknames[number]
  monthlyCost: number
  status: typeof leakStatuses[number]
  downgradedCost: number
  createdAt: string
}

export interface Debt {
  id: string
  nickname: typeof debtNicknames[number]
  startingBalance: number
  currentBalance: number
  apr: number
  minPayment: number
  createdAt: string
}

export interface CheckIn {
  id: string
  monthKey: string
  crashPadSnapshot: number | null
  totalDebtSnapshot: number | null
  leaksSavedSnapshot: number | null
  leaksCutSnapshot: number | null
  createdAt: string | null
}

export type PayFrequency = 'weekly' | 'biweekly' | 'monthly'

export interface BudgetAudit {
  monthKey: string
  plannedAt: string
  reviewedAt: string | null
  plannedIncome: number
  actualIncome: number | null
  lines: { key: string; label: string; kind: 'spending' | 'savings'; planned: number; actual: number | null }[]
  balances: { crashPad: number; debt: number; hysa: number } | null
}

export interface TrackerState {
  payFrequency: PayFrequency
  takeHomePerPay: number | null
  budgetLineAmounts: Record<string, number> | null
  budgetAudits: Record<string, BudgetAudit>
  userId: string
  currentStep: number
  completedThrough: number
  investingPercent: number
  goalTarget: number
  goalMonthly: number
  checkInDay: number
  shieldMode: typeof shieldModes[number]
  monthlyTakeHome: number
  updatedAt: string
  budget: { survival: number; plannedFun: number; shieldDebt: number; sinkingFuture: number; updatedAt: string }
  accounts: CashAccount[]
  leaks: Leak[]
  debts: Debt[]
  checkIns: CheckIn[]
  monthlyReviews: Record<string, number[]>
  // These display and calculator preferences stay on the current device.
  extra: number
  scenario: { amount: number; apr: number; months: number; growth: number }
  theme: 'light' | 'dark'
}

export interface TrackerRepository {
  getSnapshot(): TrackerState
  subscribe(listener: () => void): () => void
  getPersistenceFailed(): boolean
  update(change: (state: TrackerState) => TrackerState): void
}

const key = 'helmet-on:v2'
const legacyKey = 'helmet-on:v1'
const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/

function newTracker(): TrackerState {
  const now = new Date().toISOString()
  return {
    userId: crypto.randomUUID(), currentStep: 1, completedThrough: 0, investingPercent: 0, goalTarget: 0, goalMonthly: 0, checkInDay: 0, shieldMode: 'Active', monthlyTakeHome: 0, updatedAt: now,
    payFrequency: 'monthly', takeHomePerPay: null, budgetLineAmounts: null, budgetAudits: {},
    budget: { survival: 0, plannedFun: 0, shieldDebt: 0, sinkingFuture: 0, updatedAt: now },
    accounts: [], leaks: [], debts: [], checkIns: [], monthlyReviews: {}, extra: 0,
    scenario: { amount: 5000, apr: 24, months: 36, growth: 8 }, theme: 'light',
  }
}

interface LegacyTracker {
  debts?: { name: string; balance: number; original: number; apr: number; minimum: number }[]
  checkIns?: string[]
  extra?: number
  scenario?: TrackerState['scenario']
  theme?: TrackerState['theme']
}

function migrate(saved: LegacyTracker, defaults: TrackerState): TrackerState {
  const extra = saved.extra
  return {
    ...defaults,
    debts: (Array.isArray(saved.debts) ? saved.debts : []).flatMap(debt => {
      if (!debt || ![debt.balance, debt.original, debt.apr, debt.minimum].every(value => Number.isFinite(value) && value >= 0)) return []
      return [{
        id: crypto.randomUUID(),
        nickname: debtNicknames.find(name => name.toLowerCase() === (typeof debt.name === 'string' ? debt.name.toLowerCase() : '')) ?? 'Other Debt',
        startingBalance: Math.max(debt.original, 0.01), currentBalance: debt.balance,
        apr: debt.apr, minPayment: debt.minimum, createdAt: defaults.updatedAt,
      }]
    }),
    checkIns: [...new Set(Array.isArray(saved.checkIns) ? saved.checkIns : [])]
      .filter(value => typeof value === 'string' && monthPattern.test(value))
      .map(monthKey => ({
        id: crypto.randomUUID(), monthKey, createdAt: null,
        crashPadSnapshot: null, totalDebtSnapshot: null, leaksSavedSnapshot: null, leaksCutSnapshot: null,
      })),
    extra: typeof extra === 'number' && Number.isFinite(extra) && extra >= 0 ? extra : defaults.extra,
    scenario: { ...defaults.scenario, ...saved.scenario },
    theme: saved.theme === 'dark' ? 'dark' : 'light',
  }
}

export function createLocalTrackerRepository(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>): TrackerRepository {
  const defaults = newTracker()
  let current = defaults
  let persistenceFailed = false
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach(listener => listener())

  function readSaved(): TrackerState | null {
    const raw = storage.getItem(key)
    if (raw === null) return null
    const saved = { ...defaults, ...JSON.parse(raw) } as TrackerState
    // Previously, visiting a step could set currentStep without completing a milestone.
    saved.currentStep = Math.min(saved.currentStep, saved.completedThrough + 1)
    return normalizeWorkingBudget(saved)
  }

  try {
    const saved = readSaved()
    if (saved) current = saved
    else {
      const legacy = storage.getItem(legacyKey)
      if (legacy !== null) {
        try { current = migrate(JSON.parse(legacy) ?? {}, defaults) }
        catch { current = defaults }
        storage.setItem(key, JSON.stringify(current))
      }
    }
    // Clean up legacy free-text nicknames after the replacement has been saved.
    if (current !== defaults || storage.getItem(key) !== null) storage.removeItem(legacyKey)
  } catch {
    persistenceFailed = true
  }

  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return
    try {
      current = readSaved() ?? defaults
      persistenceFailed = false
    } catch {
      persistenceFailed = true
    }
    notify()
  })

  return {
    getSnapshot: () => current,
    getPersistenceFailed: () => persistenceFailed,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    update(change) {
      let base = current
      if (!persistenceFailed) {
        try { base = readSaved() ?? current }
        catch { persistenceFailed = true }
      }
      current = change(base)
      try {
        storage.setItem(key, JSON.stringify(current))
        persistenceFailed = false
      } catch {
        persistenceFailed = true
      }
      notify()
    },
  }
}

// TODO: Clerk auth + Cloudflare Pages Functions (/api/tracker)
// Replace the local repository with an authenticated client exposing the same snapshot,
// subscription and update contract. Hydrate only after auth resolves, reset on sign-out,
// serialize writes, and use a server version check to prevent lost concurrent updates.
// Derive user_id exclusively from the verified Clerk session on the server. Validate
// the nickname allowlists and numeric fields server-side and scope every D1 query to
// that user_id. Never send the local synthetic ID or device preferences to the API.
export const trackerRepository: TrackerRepository = createLocalTrackerRepository({
  getItem: key => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: key => window.localStorage.removeItem(key),
})
