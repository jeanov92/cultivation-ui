import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Panel, PanelHeading } from '../../components/Panels'
import { activityName, catalog, cropName, displayDate, minutes, statusName, type Session } from '../sessions/api'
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
  const crops = useQuery(catalog)
  const { entries, hasFuture } = recentActivity(sessions, today)
  if (!sessions.length) return <p>Todavía no registraste sesiones.</p>

  return (
    <>
      {!entries.length && <p>Sin actividad reciente con fecha.</p>}
      {entries.length > 0 && (
        <ol className="activity-list">
          {entries.map((session) => (
            <li key={session.id}>
              <Link to={'/sesiones/' + session.id}>
                <strong>{activityName(session)}</strong>
                <span>{cropName(crops.data, session.cultivationId)}</span>
                <time dateTime={session.date}>{displayDate(session.date)}</time>
                <span>{session.status ? minutes(session.totalMinutes) : statusName(session)}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {hasFuture && <p>Las sesiones con fecha futura se muestran en el historial.</p>}
    </>
  )
}
