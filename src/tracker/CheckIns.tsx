import { CalendarCheck } from 'lucide-react'
import { checkInStreak, crashPadBalance, debtRemaining, leakTotals, monthKey, usdExact } from './math'
import { setTracker, useTracker } from './storage'

const month = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })

export function CheckIns() {
  const { checkIns } = useTracker()
  const now = new Date()
  const key = monthKey(now)
  const done = checkIns.some(checkIn => checkIn.monthKey === key)
  const streak = checkInStreak(checkIns.map(checkIn => checkIn.monthKey), now)

  function logCheckIn() {
    const loggedAt = new Date()
    const monthKeyAtClick = monthKey(loggedAt)
    setTracker(state => {
      if (state.checkIns.some(checkIn => checkIn.monthKey === monthKeyAtClick)) return state
      const { monthly, cut } = leakTotals(state.leaks)
      return { ...state, checkIns: [...state.checkIns, {
        id: crypto.randomUUID(), monthKey: monthKeyAtClick, createdAt: loggedAt.toISOString(),
        crashPadSnapshot: crashPadBalance(state.accounts), totalDebtSnapshot: debtRemaining(state.debts),
        leaksSavedSnapshot: monthly, leaksCutSnapshot: cut,
      }] }
    })
  }

  return <section className="panel streak" aria-labelledby="check-in-title">
    <h3 id="check-in-title">Monthly 20-Minute Check-In</h3>
    <p className="muted">Update your balances and leaks first. Then save a snapshot of where you stand this month.</p>
    <p className="streak-count" aria-live="polite"><strong>{streak}</strong> {streak === 1 ? 'month' : 'months'} in a row</p>
    <p>{month.format(now)}</p>
    <button className="button primary" disabled={done} onClick={logCheckIn}><CalendarCheck size={18} />{done ? 'Check-in logged' : 'Log Monthly Check-In'}</button>
    {checkIns.length > 0 && <ul className="check-history snapshots" aria-label="Monthly check-in history">
      {[...checkIns].sort((a, b) => b.monthKey.localeCompare(a.monthKey)).map(checkIn => <li key={checkIn.id}>
        <strong>{month.format(new Date(checkIn.monthKey + '-01T12:00:00'))}</strong>
        {checkIn.crashPadSnapshot === null || checkIn.totalDebtSnapshot === null || checkIn.leaksSavedSnapshot === null
          ? <span className="muted">Logged before balance snapshots were available</span>
          : <dl><div><dt>Crash Pad</dt><dd>{usdExact.format(checkIn.crashPadSnapshot)}</dd></div>
            <div><dt>Debt left</dt><dd>{usdExact.format(checkIn.totalDebtSnapshot)}</dd></div>
            <div><dt>Leaks cut</dt><dd>{checkIn.leaksCutSnapshot ?? 'Unavailable'}</dd></div>
            <div><dt>Monthly reclaimed</dt><dd>{usdExact.format(checkIn.leaksSavedSnapshot)}</dd></div></dl>}
      </li>)}
    </ul>}
  </section>
}
