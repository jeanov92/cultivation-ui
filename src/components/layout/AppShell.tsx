import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { WorldBackground } from '../../features/world/WorldBackground'
import type { Environment } from '../../features/world/catalog'

export function AppShell({ selected, children }: { selected: Environment; children: ReactNode }) {
  return (
    <div className="app-shell">
      <WorldBackground selected={selected} />
      <Sidebar />
      <main>{children}</main>
    </div>
  )
}
