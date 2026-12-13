import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { debtNicknames, type Debt } from '../services/trackerRepository'
import { debtRemaining, projectSnowball, usdExact } from './math'
import { setTracker, useTracker } from './storage'
import { ChoiceField, MoneyField, RecordActions, RemoveRecord } from './TrackerFields'

const payoffMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })

export function DebtBoard({ inventory = false }: { inventory?: boolean }) {
  const { debts, extra, shieldMode } = useTracker()
  const [editing, setEditing] = useState<Debt | 'new' | null>(null)
  const [removing, setRemoving] = useState<string>()
  const sorted = [...debts].sort((a, b) => Number(a.currentBalance === 0) - Number(b.currentBalance === 0) || a.currentBalance - b.currentBalance)
  const recharging = shieldMode === 'Recharge Mode'
  const { months, interest } = projectSnowball(debts, recharging ? 0 : extra)
  const now = new Date()
  let timeline = 'Add a debt to estimate payoff'
  if (debts.length) {
    timeline = months === null ? 'No payoff within 50 years at this payment' : months === 0 ? 'Debt-free on this board' :
      payoffMonth.format(new Date(now.getFullYear(), now.getMonth() + months, 1)) + ' · ' + months + (months === 1 ? ' month' : ' months')
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const data = new FormData(event.currentTarget)
    const nickname = debtNicknames.find(value => value === data.get('nickname'))
    if (!nickname) return
    const debt = {
      id: editing === 'new' ? crypto.randomUUID() : editing.id, nickname,
      startingBalance: Number(data.get('startingBalance')), currentBalance: Number(data.get('currentBalance')),
      apr: Number(data.get('apr')), minPayment: Number(data.get('minimum')),
      createdAt: editing === 'new' ? new Date().toISOString() : editing.createdAt,
    }
    setTracker(state => ({ ...state, debts: editing === 'new' ? [...state.debts, debt] : state.debts.map(item => item.id === debt.id ? debt : item) }))
    setEditing(null)
  }

  return <section className="panel" aria-labelledby="debt-title">
    <div className="summary-line"><h3 id="debt-title">{inventory ? 'Debt inventory' : 'Debt Boss Board'}</h3>
      <button className="button primary compact" onClick={() => setEditing('new')}><Plus size={17} /> Add debt</button>
    </div>
    <p className="muted">{inventory ? 'List each non-mortgage debt using its current statement.' : 'Snowball order starts with the smallest active balance.'}</p>
    <div className="debt-summary" aria-live="polite">
      <div><span>Total debt remaining</span><strong>{usdExact.format(debtRemaining(debts))}</strong></div>
      {!inventory && <div><span>Projected debt-free date</span><strong>{timeline}</strong></div>}
    </div>
    {!inventory && <><label className="extra-field">Extra snowball payment per month ($)<input type="number" min="0" max="9999999" step="0.01" value={extra} disabled={recharging} onChange={event => {
      const input = event.currentTarget
      const amount = input.value === '' ? 0 : input.valueAsNumber
      if (input.validity.valid) setTracker(state => ({ ...state, extra: amount }))
    }} /></label>
    {recharging && <p className="fineprint">Extra payments are paused in Recharge Mode.</p>}
    <p className="fineprint">The first estimated payment is next month. The projection assumes fixed APRs, monthly interest, a fixed payment budget, and no new charges or fees. Freed minimums roll to the next boss.{interest !== null && months ? ' Projected interest: ' + usdExact.format(interest) + '.' : ''}</p></>}
    {editing && <form className="debt-form" key={editing === 'new' ? 'new' : editing.id} onSubmit={save}>
      <h4>{editing === 'new' ? 'Add a debt' : 'Edit ' + editing.nickname}</h4>
      <div className="money-fields">
        <ChoiceField name="nickname" label={inventory ? "What nickname will you use for this debt?" : "Debt nickname"} placeholder={inventory ? "Which nickname fits?" : undefined} options={debtNicknames} value={editing === 'new' ? undefined : editing.nickname} />
        <MoneyField name="startingBalance" label={inventory ? "How much did you owe when you started tracking this debt?" : "Starting balance ($)"} placeholder={inventory ? "What was the starting balance?" : undefined} min={0.01} value={editing === 'new' ? undefined : editing.startingBalance} />
        <MoneyField name="currentBalance" label={inventory ? "How much do you owe today?" : "Current balance ($)"} placeholder={inventory ? "What is the balance now?" : undefined} value={editing === 'new' ? undefined : editing.currentBalance} />
        <label>{inventory ? "What annual interest rate does your statement show?" : "APR (%)"}<input name="apr" type="number" required min="0" max="999" step="0.01" placeholder={inventory ? "What is the APR (%)?" : undefined} defaultValue={editing === 'new' ? undefined : editing.apr} /></label>
        <MoneyField name="minimum" label={inventory ? "What is your required monthly payment?" : "Minimum payment ($)"} placeholder={inventory ? "What is the monthly minimum?" : undefined} value={editing === 'new' ? undefined : editing.minPayment} />
      </div>
      <div className="actions"><button className="button primary compact">Save debt</button><button type="button" className="button secondary compact" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}
    {sorted.length ? <ul className="boss-list">{sorted.map(debt => {
      const hp = Math.round(debt.currentBalance / debt.startingBalance * 100)
      return <li key={debt.id}>
        <div className="summary-line"><strong>{debt.nickname}</strong><span>{debt.currentBalance ? usdExact.format(debt.currentBalance) : 'Defeated'}</span></div>
        {!inventory && <progress max={debt.startingBalance} value={Math.min(debt.currentBalance, debt.startingBalance)} aria-label={debt.nickname + ' remaining HP'} aria-valuetext={hp + '% of starting balance'} />}
        <div className="summary-line"><small>{!inventory && hp + '% HP · '}{debt.apr}% APR · {usdExact.format(debt.minPayment)} minimum</small>
          <RecordActions nickname={debt.nickname} onEdit={() => setEditing(debt)} onRemove={() => setRemoving(debt.id)} /></div>
        {removing === debt.id && <RemoveRecord label="debt" onRemove={() => {
          setTracker(state => ({ ...state, debts: state.debts.filter(item => item.id !== debt.id) }))
          if (editing === debt) setEditing(null)
          setRemoving(undefined)
        }} onCancel={() => setRemoving(undefined)} />}
      </li>
    })}</ul> : <p className="empty">{inventory ? 'Add your non-mortgage debts here. If you have none, leave the list empty.' : 'No bosses on the board yet. Add a balance to start.'}</p>}
  </section>
}
