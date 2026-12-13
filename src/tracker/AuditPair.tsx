import type { ReactNode } from 'react'

export function AuditPair({ children, title, explanation }: { children: ReactNode; title: string; explanation: ReactNode }) {
  return <div className="audit-pair">
    <div className="audit-pair-data">{children}</div>
    <aside className="panel step-guide audit-pair-guide"><h3>{title}</h3><div>{explanation}</div></aside>
  </div>
}
