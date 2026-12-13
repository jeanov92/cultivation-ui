import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ApiError } from '../../api/client'
import { LoadError, Panel } from '../../components/Panels'
import { readPreset } from './shortcuts'
import { cultivationNames, sessionDetail, sessionList, useSaveSession, type Session, type SessionInput } from './api'

function today() {
  const now = new Date()
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')].join('-')
}

export function SessionEditor() {
  const { id } = useParams()
  const detail = useQuery({ ...sessionDetail(id ?? ''), enabled: id !== undefined })
  const title = id ? 'Editar sesión' : 'Nueva sesión'

  return (
    <Panel className="editor">
      <Link to={id ? '/sesiones/' + id : '/sesiones'}>Volver</Link>
      <h1>{title}</h1>
      {id && detail.isPending && <p role="status">Cargando sesión…</p>}
      {id && detail.error && <LoadError error={detail.error} retry={() => void detail.refetch()} />}
      {(!id || detail.data) && <SessionForm key={id ?? 'new'} session={detail.data} />}
    </Panel>
  )
}

function SessionForm({ session }: { session?: Session }) {
  const location = useLocation()
  const defaults = session ?? readPreset(location.state)
  const [error, setError] = useState<string>()
  const [fields, setFields] = useState<Record<string, string>>({})
  const sessions = useQuery(sessionList)
  const save = useSaveSession(session && String(session.id))
  const navigate = useNavigate()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(undefined)
    setFields({})

    const data = new FormData(event.currentTarget)
    const notes = String(data.get('notes'))
    const input: SessionInput = {
      cultivation: String(data.get('cultivation')),
      activity: String(data.get('activity')),
      date: String(data.get('date')),
      durationInMinutes: Number(data.get('durationInMinutes')),
      notes: notes.trim() ? notes : null,
    }
    const invalid: Record<string, string> = {}
    if (!input.cultivation.trim()) invalid.cultivation = 'Escribe el nombre del cultivo.'
    if (!input.activity.trim()) invalid.activity = 'Escribe el nombre de la actividad.'
    if (Object.keys(invalid).length) {
      setFields(invalid)
      return
    }

    const patch = session ? Object.fromEntries(
      (Object.keys(input) as (keyof SessionInput)[])
        .filter((key) => input[key] !== session[key] && (key !== 'notes' || input.notes !== null))
        .map((key) => [key, input[key]]),
    ) : input

    if (session && !Object.keys(patch).length) {
      setError('No hay cambios para guardar.')
      return
    }

    try {
      const updated = await save.mutateAsync(patch)
      navigate('/sesiones/' + updated.id, { replace: true })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No se pudo guardar la sesión.')
      if (failure instanceof ApiError) {
        setFields(Object.fromEntries(failure.fields.map(({ field, message }) => [field, message])))
      }
    }
  }

  function fieldError(name: string) {
    return fields[name] && <span className="field-error" role="alert" id={name + '-error'}>{fields[name]}</span>
  }

  function fieldProps(name: string, help?: string) {
    return {
      name,
      id: name,
      'aria-invalid': Boolean(fields[name]),
      'aria-describedby': [help, fields[name] && name + '-error'].filter(Boolean).join(' ') || undefined,
    }
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={save.isPending} className="form-fields">
        <div className="field">
          <label htmlFor="cultivation">Cultivo</label>
          <input {...fieldProps('cultivation')} defaultValue={defaults?.cultivation} list="cultivation-options" required maxLength={255} />
          <datalist id="cultivation-options">
            {cultivationNames(sessions.data ?? []).map((name) => <option key={name} value={name} />)}
          </datalist>
          {fieldError('cultivation')}
        </div>
        <div className="field">
          <label htmlFor="activity">Actividad</label>
          <input {...fieldProps('activity')} defaultValue={defaults?.activity} required maxLength={255} />
          {fieldError('activity')}
        </div>
        <div className="field">
          <label htmlFor="date">Fecha</label>
          <input {...fieldProps('date')} type="date" defaultValue={session?.date ?? today()} required />
          {fieldError('date')}
        </div>
        <div className="field">
          <label htmlFor="durationInMinutes">Duración en minutos</label>
          <input {...fieldProps('durationInMinutes')} type="number" min={1} max={2147483647} step={1}
            defaultValue={session?.durationInMinutes} required />
          {fieldError('durationInMinutes')}
        </div>
        <div className="field full-width">
          <label htmlFor="notes">Notas (opcional)</label>
          <textarea {...fieldProps('notes', session?.notes ? 'notes-help' : undefined)}
            defaultValue={session?.notes ?? ''} rows={4} />
          {session?.notes && <small id="notes-help">Si dejas las notas vacías, se conservará el texto anterior.</small>}
          {fieldError('notes')}
        </div>
        {error && <p role="alert" className="field-error full-width">{error}</p>}
        <div className="actions full-width">
          <button className="button" type="submit">{save.isPending ? 'Guardando…' : 'Guardar sesión'}</button>
          {!save.isPending && <Link className="button secondary"
            to={session ? '/sesiones/' + session.id : '/sesiones'}>Cancelar</Link>}
        </div>
      </fieldset>
    </form>
  )
}
