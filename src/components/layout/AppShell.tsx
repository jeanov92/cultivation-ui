import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Sidebar } from './Sidebar'
import { WorldBackground } from '../../features/world/WorldBackground'
import type { Environment } from '../../features/world/catalog'

export function AppShell({ selected, children }: { selected: Environment; children: ReactNode }) {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [pathname])

  return (
    <div className="app-shell">
      <a className="skip-link button" href="#content">Saltar al contenido</a>
      <WorldBackground selected={selected} />
      <Sidebar />
      <main id="content" ref={main} tabIndex={-1}>{children}</main>
    </div>
  )
}
