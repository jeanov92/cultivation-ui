import type { ReactNode } from 'react'

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={'panel ' + className}>{children}</section>
}

export function LoadError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div className="load-error" role="alert">
      <p>{error.message}</p>
      <button className="button secondary" onClick={retry}>Reintentar</button>
    </div>
  )
}
