import type { ReactNode } from 'react'

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={'panel ' + className}>{children}</section>
}

export function PanelHeading({ icon, children }: {
  icon: 'chart' | 'sprout' | 'book'
  children: ReactNode
}) {
  return (
    <h2 className="panel-heading">
      <svg viewBox="0 0 16 16" width="26" height="26" aria-hidden="true">
        <use href={import.meta.env.BASE_URL + 'assets/ui/navigation.svg#' + icon} />
      </svg>
      {children}
    </h2>
  )
}

export function LoadError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div className="load-error" role="alert">
      <p>{error.message}</p>
      <button className="button secondary" onClick={retry}>Reintentar</button>
    </div>
  )
}
