import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { accountNicknames, accountTypes, shieldModes, type CashAccount } from '../services/trackerRepository'
import { crashPadBalance, usdExact } from './math'
import { setTracker, useTracker } from './storage'
import { ChoiceField, MoneyField, RecordActions, RemoveRecord } from './TrackerFields'

export function CashAccounts({ reserve = false }: { reserve?: boolean }) {
  const tracker = useTracker()
  const types = reserve ? ['HYSA'] as const : accountTypes.filter(type => type !== 'HYSA')
  const accounts = tracker.accounts.filter(account => reserve ? account.accountType === 'HYSA' : account.accountType !== 'HYSA')
  const [editing, setEditing] = useState<CashAccount | 'new' | null>(null)
  const [removing, setRemoving] = useState<string>()
  const total = accounts.reduce((sum, account) => sum + account.balance, 0)

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const data = new FormData(event.currentTarget)
    const nickname = accountNicknames.find(value => value === data.get('nickname'))
    const accountType = types.find(value => value === data.get('type'))
    if (!nickname || !accountType) return
    const account = {
      id: editing === 'new' ? crypto.randomUUID() : editing.id, nickname, accountType,
      balance: Number(data.get('balance')), updatedAt: new Date().toISOString(),
    }
    setTracker(state => ({ ...state, accounts: editing === 'new' ? [...state.accounts, account] :
      state.accounts.map(item => item.id === account.id ? account : item) }))
    setEditing(null)
  }

  return <section className="panel" aria-labelledby="accounts-title">
    <div className="summary-line"><h3 id="accounts-title">{reserve ? 'High-Yield Savings Accounts' : 'Cash Accounts'}</h3>
      <button className="button primary compact" onClick={() => setEditing('new')}><Plus size={17} /> Add account</button>
    </div>
    <div className="summary-line ledger-total"><span>Total cash</span><strong>{usdExact.format(total)}</strong></div>
    {editing && <form className="debt-form" key={editing === 'new' ? 'new' : editing.id} onSubmit={save}>
      <h4>{editing === 'new' ? 'Add cash account' : 'Edit ' + editing.nickname}</h4>
      <div className="money-fields">
        <ChoiceField name="nickname" label="Account nickname" options={accountNicknames} value={editing === 'new' ? undefined : editing.nickname} />
        <ChoiceField name="type" label="Account type" options={types} value={reserve ? 'HYSA' : editing === 'new' ? undefined : editing.accountType} />
        <MoneyField name="balance" label="Current balance ($)" value={editing === 'new' ? undefined : editing.balance} />
      </div>
      <div className="actions"><button className="button primary compact">Save account</button><button type="button" className="button secondary compact" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}
    {accounts.length ? <ul className="boss-list">{accounts.map(account => <li key={account.id}>
      <div className="summary-line"><strong>{account.nickname}</strong><span>{usdExact.format(account.balance)}</span></div>
      <div className="summary-line"><small>{account.accountType}</small><RecordActions nickname={account.nickname} onEdit={() => setEditing(account)} onRemove={() => setRemoving(account.id)} /></div>
      {removing === account.id && <RemoveRecord label="account" onRemove={() => {
        setTracker(state => ({ ...state, accounts: state.accounts.filter(item => item.id !== account.id) }))
        if (editing === account) setEditing(null)
        setRemoving(undefined)
      }} onCancel={() => setRemoving(undefined)} />}
    </li>)}</ul> : <p className="empty">Add an account to start tracking your cash.</p>}
  </section>
}

export function CrashPad() {
  const { accounts, shieldMode } = useTracker()
  const balance = crashPadBalance(accounts)
  const goal = 2000
  const blocks = Math.floor(Math.min(1, balance / goal) * 20)
  return <section className="panel" aria-labelledby="shield-title">
    <h3 id="shield-title">Crash Pad Shield</h3>
    <div className="ledger-total summary-line" aria-live="polite"><strong>{usdExact.format(balance)}</strong><span>of {usdExact.format(goal)}</span></div>
    <div role="progressbar" aria-label="Crash Pad Shield progress" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(balance, goal)} aria-valuetext={usdExact.format(balance) + ' saved toward ' + usdExact.format(goal)} className="shield-blocks">
      {Array.from({ length: 20 }, (_, i) => <span key={i} className={i < blocks ? 'filled' : ''} />)}
    </div>
    <p className="fineprint">Cash accounts typed Crash Pad count toward the shield.</p>
    <fieldset className="shield-mode"><legend>Shield mode</legend>
      {shieldModes.map(mode => <label key={mode}><input type="radio" name="shield-mode" checked={shieldMode === mode} onChange={() => setTracker(state => ({ ...state, shieldMode: mode, updatedAt: new Date().toISOString() }))} />{mode}</label>)}
    </fieldset>
    {shieldMode === 'Recharge Mode' && <p className="fineprint">Refill the Crash Pad first. The payoff estimate pauses extra snowball payments and keeps minimums in the plan.</p>}
  </section>
}
