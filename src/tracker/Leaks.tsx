import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { leakNicknames, leakStatuses, type Leak } from '../services/trackerRepository'
import { leakTotals, usdExact } from './math'
import { setTracker, useTracker } from './storage'
import { ChoiceField, MoneyField, RecordActions, RemoveRecord } from './TrackerFields'

export function Leaks() {
  const { leaks } = useTracker()
  const [editing, setEditing] = useState<Leak | 'new' | null>(null)
  const [status, setStatus] = useState<Leak['status'] | ''>('')
  const [removing, setRemoving] = useState<string>()
  const [error, setError] = useState('')
  const { monthly, annual } = leakTotals(leaks)

  function edit(leak: Leak | 'new') {
    setEditing(leak)
    setStatus(leak === 'new' ? '' : leak.status)
    setError('')
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing || !status) return
    const data = new FormData(event.currentTarget)
    const nickname = leakNicknames.find(value => value === data.get('nickname'))
    if (!nickname) return
    const monthlyCost = Number(data.get('monthlyCost'))
    const downgradedCost = status === 'Downgrade' ? Number(data.get('downgradedCost')) : 0
    if (status === 'Downgrade' && downgradedCost >= monthlyCost) {
      setError('Enter a downgraded cost below the original monthly cost.')
      return
    }
    const leak = {
      id: editing === 'new' ? crypto.randomUUID() : editing.id, nickname, monthlyCost, status, downgradedCost,
      createdAt: editing === 'new' ? new Date().toISOString() : editing.createdAt,
    }
    setTracker(state => ({ ...state, leaks: editing === 'new' ? [...state.leaks, leak] : state.leaks.map(item => item.id === leak.id ? leak : item) }))
    setEditing(null)
  }

  return <section className="panel" aria-labelledby="leaks-title">
    <div className="summary-line"><h3 id="leaks-title">Leak Assassin Log</h3>
      <button className="button primary compact" onClick={() => edit('new')}><Plus size={17} /> Add leak</button>
    </div>
    <div className="debt-summary" aria-live="polite"><div><span>Monthly cash reclaimed</span><strong>{usdExact.format(monthly)}</strong></div><div><span>Annual cash reclaimed</span><strong>{usdExact.format(annual)}</strong></div></div>
    {editing && <form className="debt-form" key={editing === 'new' ? 'new' : editing.id} onSubmit={save} onChange={() => setError('')}>
      <h4>{editing === 'new' ? 'Add a recurring leak' : 'Edit ' + editing.nickname}</h4>
      <div className="money-fields">
        <ChoiceField name="nickname" label="Which recurring expense are you reviewing?" placeholder="Which nickname fits?" options={leakNicknames} value={editing === 'new' ? undefined : editing.nickname} />
        <MoneyField name="monthlyCost" label="What does it normally cost per month?" placeholder="What is the original monthly cost?" min={0.01} value={editing === 'new' ? undefined : editing.monthlyCost} />
        <label>Will you cut it, keep it, or switch to a lower cost?<select required value={status} onChange={event => setStatus(event.target.value as Leak['status'] | '')}><option value="" disabled>What will you do with it?</option>{leakStatuses.map(option => <option key={option}>{option}</option>)}</select></label>
        {status === 'Downgrade' && <MoneyField name="downgradedCost" label="What will it cost after the downgrade?" placeholder="What is the new monthly cost?" value={editing === 'new' || editing.status !== 'Downgrade' ? undefined : editing.downgradedCost} />}
      </div>
      {error && <p role="alert" className="money-warning">{error}</p>}
      <div className="actions"><button className="button primary compact">Save leak</button><button type="button" className="button secondary compact" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}
    {leaks.length ? <ul className="boss-list">{leaks.map(leak => <li key={leak.id}>
      <div className="summary-line"><strong>{leak.nickname}</strong><span>{usdExact.format(leakTotals([leak]).monthly)}/mo saved</span></div>
      <div className="summary-line"><small>{leak.status} · {usdExact.format(leak.monthlyCost)}/mo original</small><RecordActions nickname={leak.nickname} onEdit={() => edit(leak)} onRemove={() => setRemoving(leak.id)} /></div>
      {removing === leak.id && <RemoveRecord label="leak" onRemove={() => {
        setTracker(state => ({ ...state, leaks: state.leaks.filter(item => item.id !== leak.id) }))
        if (editing === leak) setEditing(null)
        setRemoving(undefined)
      }} onCancel={() => setRemoving(undefined)} />}
    </li>)}</ul> : <p className="empty">Log a recurring expense to see what cutting or downgrading it would reclaim.</p>}
  </section>
}
