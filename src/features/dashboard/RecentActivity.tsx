import type { UseQueryResult } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Panel, PanelHeading } from '../../components/Panels'
import { displayDate, type Session } from '../sessions/api'
import { recentActivity } from '../sessions/recentActivity'

interface RecentActivityProps {
  sessions: UseQueryResult<Session[]>
  today: string
}

export function RecentActivity({ sessions, today }: RecentActivityProps) {
  return (
    <Panel className="dashboard-activity">
      <header>
        <PanelHeading icon="book">Actividad reciente</PanelHeading>
        <Link to="/sesiones">Ver historial <span aria-hidden="true">→</span></Link>
      </header>
      {sessions.isPending && <p role="status">Cargando actividad…</p>}
      {sessions.isError && (
        <div className="load-error">
          <p>No se pudo cargar la actividad.</p>
          <button className="button secondary" onClick={() => void sessions.refetch()}>Reintentar</button>
        </div>
      )}
      {sessions.isSuccess && <ActivityList sessions={sessions.data} today={today} />}
    </Panel>
  )
}

function ActivityList({ sessions, today }: { sessions: Session[]; today: string }) {
  const { entries, hasFuture } = recentActivity(sessions, today)
  if (!sessions.length) return <p>Todavía no registraste sesiones.</p>

  return (
    <>
      {entries.length > 0 && (
        <ol className="activity-list">
          {entries.map((session) => (
            <li key={session.id}>
              <Link to={'/sesiones/' + session.id}>
                <strong>{session.activity}</strong>
                <span>{session.cultivation}</span>
                <time dateTime={session.date}>{displayDate(session.date)}</time>
                <span>{session.durationInMinutes} min</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {hasFuture && <p>Las sesiones con fecha futura se muestran en el historial.</p>}
    </>
  )
}
