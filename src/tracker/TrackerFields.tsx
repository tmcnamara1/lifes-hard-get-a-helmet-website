import { Pencil, Trash2 } from 'lucide-react'

export function MoneyField({ name, label, value, placeholder, min = 0 }: { name: string; label: string; value?: number; placeholder?: string; min?: number }) {
  return <label>{label}<input name={name} type="number" required min={min} max="99999999" step="0.01" placeholder={placeholder} defaultValue={value} /></label>
}

export function ChoiceField({ name, label, options, value, placeholder, onChange }: { name: string; label: string; options: readonly string[]; value?: string; placeholder?: string; onChange?: (value: string) => void }) {
  return <label>{label}<select name={name} required defaultValue={value ?? ''} onChange={event => onChange?.(event.target.value)}>
    {!value && <option value="" disabled>{placeholder ?? 'Choose ' + label.toLowerCase()}</option>}
    {options.map(option => <option key={option}>{option}</option>)}
  </select></label>
}

export function RecordActions({ nickname, onEdit, onRemove }: { nickname: string; onEdit: () => void; onRemove: () => void }) {
  return <div className="flex gap-1">
    <button type="button" className="icon-button" onClick={onEdit} aria-label={'Edit ' + nickname}><Pencil size={16} /></button>
    <button type="button" className="icon-button" onClick={onRemove} aria-label={'Remove ' + nickname}><Trash2 size={16} /></button>
  </div>
}

export function RemoveRecord({ label, onRemove, onCancel }: { label: string; onRemove: () => void; onCancel: () => void }) {
  return <div className="actions">
    <button type="button" className="button secondary compact" onClick={onRemove}>Remove {label}</button>
    <button type="button" className="text-link" onClick={onCancel}>Keep {label}</button>
  </div>
}
