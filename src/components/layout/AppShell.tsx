import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { landscape, type Environment } from '../../features/world/catalog'

export function AppShell({ selected, children }: { selected: Environment; children: ReactNode }) {
  return (
    <div className="app-shell">
      <div className="world" aria-hidden="true" style={{ backgroundImage: 'url(' + landscape(selected.file) + ')' }} />
      <Sidebar />
      <main>{children}</main>
    </div>
  )
}
