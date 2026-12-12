import { useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { LoadError, Panel } from '../../components/Panels'
import { displayDate, sessionDetail, sessionList, useDeleteSession, type Session } from './api'
import { ApiError } from '../../api/client'

export function SessionsPage() {
  const sessions = useQuery(sessionList)

  return (
    <Panel>
      <header className="section-heading">
        <h1>Sesiones</h1>
        <Link className="button" to="/sesiones/nueva">+ Nueva sesión</Link>
      </header>
      {sessions.isPending && <p role="status">Cargando sesiones…</p>}
      {sessions.error && <LoadError error={sessions.error} retry={() => void sessions.refetch()} />}
      {sessions.isSuccess && (sessions.data.length
        ? <SessionTable sessions={sessions.data} />
        : <p>Todavía no registraste sesiones.</p>)}
    </Panel>
  )
}

function SessionTable({ sessions }: { sessions: Session[] }) {
  return (
    <div className="table-scroll" role="region" aria-label="Listado de sesiones" tabIndex={0}>
      <table>
        <thead><tr><th>Actividad</th><th>Cultivo</th><th>Fecha</th><th>Duración</th></tr></thead>
        <tbody>
          {sessions.map((session) => (
            <tr key={session.id}>
              <td><Link to={'/sesiones/' + session.id}>{session.activity}</Link></td>
              <td>{session.cultivation}</td>
              <td><time dateTime={session.date}>{displayDate(session.date)}</time></td>
              <td>{session.durationInMinutes} min</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function SessionDetail() {
  const { id = '' } = useParams()
  const detail = useQuery(sessionDetail(id))

  return (
    <Panel className="detail">
      <Link to="/sesiones">Volver a sesiones</Link>
      <h1>Detalle de sesión</h1>
      {detail.isPending && <p role="status">Cargando sesión…</p>}
      {detail.error instanceof ApiError && detail.error.status === 404
        ? <p role="alert">{detail.error.message}</p>
        : detail.error && <LoadError error={detail.error} retry={() => void detail.refetch()} />}
      {detail.isSuccess && (
        <>
          <dl>
            <dt>Actividad</dt><dd>{detail.data.activity}</dd>
            <dt>Cultivo</dt><dd>{detail.data.cultivation}</dd>
            <dt>Fecha</dt><dd><time dateTime={detail.data.date}>{displayDate(detail.data.date)}</time></dd>
            <dt>Duración</dt><dd>{detail.data.durationInMinutes} min</dd>
            <dt>Notas</dt><dd className="notes">{detail.data.notes || 'Sin notas'}</dd>
          </dl>
          <div className="actions">
            <Link className="button" to={'/sesiones/' + id + '/editar'}>Editar</Link>
            <DeleteSessionDialog key={id} id={id} activity={detail.data.activity} />
          </div>
        </>
      )}
    </Panel>
  )
}

function DeleteSessionDialog({ id, activity }: { id: string; activity: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState<Error | null>(null)
  const deletion = useDeleteSession(id)
  const navigate = useNavigate()

  async function confirm() {
    setError(null)
    try {
      await deletion.mutateAsync()
      dialog.current?.close()
      navigate('/sesiones', { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure : new Error('No se pudo eliminar la sesión.'))
    }
  }

  return (
    <>
      <button className="button danger" onClick={() => {
        setError(null)
        dialog.current?.showModal()
      }}>Eliminar</button>
      <dialog ref={dialog} className="panel" aria-labelledby="delete-title"
        onCancel={(event) => { if (deletion.isPending) event.preventDefault() }}>
        <h2 id="delete-title">¿Eliminar esta sesión?</h2>
        <p>Se eliminará la sesión «{activity}».</p>
        {error && <p role="alert">{error.message}</p>}
        <div className="actions">
          <button className="button secondary" autoFocus disabled={deletion.isPending}
            onClick={() => dialog.current?.close()}>Cancelar</button>
          <button className="button danger" disabled={deletion.isPending} onClick={() => void confirm()}>
            {deletion.isPending ? 'Eliminando…' : 'Confirmar eliminación'}
          </button>
        </div>
      </dialog>
    </>
  )
}
