import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { LoadError, Panel } from '../../components/Panels'
import { readPreset } from './shortcuts'
import { catalog, cropName, days, displayDate, sessionDetail, useWrite, type Activity, type Session } from './api'
import { buildInput, durations } from './edit'
import { useCalendarDay, useLocalDate } from '../dashboard/useLocalDate'

export function SessionEditor() {
  const { id } = useParams()
  const detail = useQuery({ ...sessionDetail(id ?? ''), enabled: !!id })
  return <Panel className="editor workspace">
    <Link to={id ? '/sesiones/' + id : '/sesiones'}>Volver</Link>
    <h1>{id ? 'Editar sesión' : 'Nueva sesión'}</h1>
    {id && detail.isPending && <p role="status">Cargando…</p>}
    {detail.error && <LoadError error={detail.error} retry={() => void detail.refetch()} />}
    {(!id || detail.data) && <SessionForm key={id ?? 'new'} session={detail.data} />}
  </Panel>
}

const labels = ['Tiempo total', 'Pausas', 'Tiempo efectivo informado']
function SessionForm({ session }: {session?: Session}) {
  // Keep the original version even if a background refresh arrives during editing.
  const [original] = useState(session)
  const preset = readPreset(useLocation().state)
  const [params] = useSearchParams()
  const crops = useQuery(catalog)
  const journals = useQuery(days)
  const [owner, setOwner] = useState(original?.cultivationId ?? preset?.cultivationId ?? params.get('cultivo') ?? '')
  const [activities, setActivities] = useState<Activity[]>(original?.activities ?? (original ? [] : [{name:preset?.activity ?? ''}]))
  const [total, setTotal] = useState(String(original?.totalMinutes ?? ''))
  const [pause, setPause] = useState(String(original?.breakMinutes ?? ''))
  const [effective, setEffective] = useState(String(original?.effectiveMinutes ?? ''))
  const save = useWrite<Session>()
  const navigate = useNavigate()
  const today = useLocalDate()
  const day = useCalendarDay()
  const linked = journals.data?.filter(d => d.cultivationId === owner) ?? []
  const update = (index:number, patch:Partial<Activity>) =>
    setActivities(rows => rows.map((a,i) => i === index ? {...a,...patch} : a))
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = buildInput(new FormData(event.currentTarget), activities, original)
    const path = original ? 'sessions/' + original.id + '?version=' + original.version : 'sessions'
    save.mutate({path, method: original ? 'PUT' : 'POST', data:input},
      {onSuccess: saved => navigate('/sesiones/' + saved.id, {replace:true})})
  }
  if (crops.error || journals.error) return <p role="alert">No se pudo leer el catálogo o las jornadas. Volvé a intentar.</p>
  if (!crops.data || !journals.data || day.isLoading) return <p>Cargando catálogo…</p>
  if (!crops.data.length) return <Link className="button" to="/cultivos">Crear primer cultivo</Link>
  return <form onSubmit={submit}>
    <div className="form-fields">
      <label>Cultivo<select name="cultivationId" required value={owner} onChange={e=>setOwner(e.target.value)}>
        <option value="">Elegí un cultivo</option>
        {crops.data.map(c=><option key={c.id} value={c.id}>{cropName(crops.data,c.id)}</option>)}
      </select></label>
      <label>Jornada<select key={owner} name="dayId" defaultValue={owner === original?.cultivationId ? original?.dayId : ''}>
        <option value="">Sin jornada</option>
        {linked.map(d=><option key={d.id} value={d.id}>{displayDate(d.date)} · {d.number ?? d.id.slice(0,8)}</option>)}
      </select></label>
      <label>Fecha<input type="date" name="date" defaultValue={original ? original.date ?? '' : today}/></label>
      <label>Estado<select name="status" defaultValue={original ? original.status ?? '' : 'completed'}>
        <option value="">Sin confirmar</option><option value="completed">Realizada</option><option value="planned">Prevista</option>
      </select></label>
    </div>
    <h2>Actividades</h2>
    {activities.map((a,i)=><div className="activity-row" key={i}>
      <label>Actividad {i+1}<input required maxLength={255} value={a.name} onChange={e=>update(i,{name:e.target.value})}/></label>
      <label>Minutos efectivos<input type="number" min="0" value={a.effectiveMinutes ?? ''}
        onChange={e=>update(i,{effectiveMinutes:e.target.value === '' ? undefined : Number(e.target.value)})}/></label>
      <button className="button secondary" type="button" onClick={()=>setActivities(rows=>rows.filter((_,j)=>j!==i))}>Quitar</button>
    </div>)}
    <button type="button" className="button secondary" onClick={()=>setActivities([...activities,{name:''}])}>+ Actividad</button>
    <h2>Tiempo en minutos</h2>
    <p>Dejá en blanco lo que desconozcas. Usá 0 si sabés que no hubo pausas.</p>
    {durations.map((field,i)=><div className="form-fields" key={field}>
      <label>{labels[i]}<input type="number" min={i===0?1:0} max={2147483647} name={field}
        value={[total,pause,effective][i]} onChange={e=>{
          const select = e.currentTarget.form?.elements.namedItem(field+'Quality') as HTMLSelectElement
          select.value = ''
          const updateDuration = [setTotal,setPause,setEffective][i]
          updateDuration(e.target.value)
        }}/></label>
      <label>Precisión de {labels[i].toLowerCase()}<select name={field+'Quality'} defaultValue={original?.meta.quality?.['/'+field] ?? ''}>
        <option value="">Desconocida</option><option value="exact">Exacta</option><option value="estimated">Estimada</option><option value="inferred">Inferida</option>
      </select></label>
    </div>)}
    <p aria-live="polite">{effective ? 'Efectivo informado · '+effective+' min' : total && pause && Number(total)>=Number(pause)
      ? 'Efectivo calculado · '+(Number(total)-Number(pause))+' min' : 'Tiempo efectivo desconocido'}</p>
    <details><summary>Bitácora de la sesión</summary>
      <div className="form-fields">
        {Object.entries({emotionsBefore:'Antes',emotionsDuring:'Durante',emotionsAfter:'Después',reflection:'Reflexión',
          learnings:'Aprendizajes',difficulties:'Dificultades',results:'Resultados',nextSteps:'Próximos pasos'})
          .map(([key,label])=><label key={key}>{label}<textarea name={'journal/'+key} defaultValue={original?.journal?.[key]}/></label>)}
      </div>
    </details>
    <label>Notas<textarea rows={3} name="notes" defaultValue={original?.notes}/></label>
    <details><summary>Horarios y procedencia</summary>
      <div className="form-fields">
        <label>Inicio<input name="startedAt" placeholder="2026-01-01T10:00-03:00" defaultValue={original?.startedAt}/></label>
        <label>Fin<input name="endedAt" placeholder="2026-01-01T11:00-03:00" defaultValue={original?.endedAt}/></label>
        <label>Zona horaria<input name="timeZone" defaultValue={original?.timeZone}/></label>
        <label>Origen<input name="source" defaultValue={original?.meta.source ?? 'manual'}/></label>
        <label>Referencia<input name="reference" defaultValue={original?.meta.reference}/></label>
      </div>
      {original && <pre>{JSON.stringify({journal:original.journal,minuteSources:original.minuteSources,activities:original.activities},null,2)}</pre>}
    </details>
    {save.error && <p role="alert">{save.error.message}</p>}
    <button className="button" disabled={save.isPending}>Guardar sesión</button>
  </form>
}
