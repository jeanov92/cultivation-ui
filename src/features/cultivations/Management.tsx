import { useEffect, useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { Panel } from '../../components/Panels'
import { calendar, catalog, cropName, days, displayDate, plans, useWrite, type Crop, type Day } from '../sessions/api'
import { useCalendarDay } from '../dashboard/useLocalDate'

export function CropSelect({value, onChange, empty = 'Todos los cultivos'}: {value:string; onChange:(id:string)=>void; empty?:string}) {
  const crops = useQuery(catalog)
  return <label>Cultivo<select value={value} onChange={e=>onChange(e.target.value)}>
    <option value="">{empty}</option>
    {crops.data?.map(c=><option key={c.id} value={c.id}>{cropName(crops.data,c.id)}</option>)}
  </select>{crops.error?.message}</label>
}

const lists = {goals:'Objetivos', preferences:'Preferencias', commitments:'Compromisos'}
function Profile({crop, select}: {crop?:Crop; select:(id:string)=>void}) {
  const save = useWrite<Crop>()
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const data: Record<string,unknown> = {}
    for (const [key,value] of form) {
      const text = String(value)
      if (key in lists) {
        if (text.trim()) data[key] = text.split('\n').filter(line=>line.trim())
      } else if (text || key === 'notes') data[key] = text
    }
    save.mutate({path:crop ? 'cultivations/'+crop.id : 'cultivations', method:crop?'PATCH':'POST', data},
      {onSuccess: result => select(result.id)})
  }
  return <form onSubmit={submit}>
    <div className="form-fields">
      <label>Nombre<input required name="name" maxLength={255} defaultValue={crop?.name}/></label>
      <label>Fecha de creación<input type="date" name="createdOn" defaultValue={crop?.createdOn}/></label>
      <label>Descripción<textarea name="description" defaultValue={crop?.description}/></label>
      <label>Propósito<textarea name="purpose" defaultValue={crop?.purpose}/></label>
      {Object.entries(lists).map(([key,label])=><label key={key}>{label} · una línea por idea
        <textarea name={key} defaultValue={crop?.[key as keyof typeof lists]?.join('\n')}/></label>)}
      <label>Notas<textarea name="notes" defaultValue={crop?.notes}/></label>
    </div>
    {crop && <small>Los campos opcionales vacíos conservan su valor anterior, excepto las notas.</small>}
    <button className="button" disabled={save.isPending}>{crop?'Guardar ficha':'Crear cultivo'}</button>
    {save.isSuccess && <p role="status">Ficha guardada.</p>}{save.error && <p role="alert">{save.error.message}</p>}
  </form>
}

function Periods({crop}: {crop:Crop}) {
  const today = useCalendarDay().data
  const write = useWrite()
  const last = crop.activePeriods.at(-1)
  const active = last && !last.until
  const [date,setDate] = useState('')
  const [notice,setNotice] = useState('')
  const journals = useQuery(days)
  const createDay = useWrite<Day>()
  return <>
    <Panel>
      <h2>Períodos de actividad</h2>
      {crop.activePeriods.map(p=><p key={p.from}>{displayDate(p.from)} · {p.until ? 'En pausa desde '+displayDate(p.until) : 'Abierto'}
        {' · '}<Link to={'/estadisticas?cultivo='+crop.id+'&desde='+p.from+(p.until?'&hasta='+previous(p.until):'')}>Ver racha</Link></p>)}
      {!last && <p>Vigencia desconocida</p>}
      {today ? <form onSubmit={e=>{
        e.preventDefault()
        write.mutate({path:'cultivations/'+crop.id+(active?'/pause':'/activate'),data:{date:date||today}})
      }}>
        <label>{active?'Primer día en pausa':'Primer día activo'}<input type="date" min={today} required value={date||today} onChange={e=>setDate(e.target.value)}/></label>
        <button className="button" disabled={write.isPending}>{active?'Pausar':last?'Reactivar':'Activar'}</button>
        {write.error && <p role="alert">{write.error.message}</p>}
      </form> : <Link to="/calendario">Configurar calendario</Link>}
    </Panel>
    <Panel>
      <h2>Jornadas</h2>
      {journals.data?.filter(d=>d.cultivationId===crop.id).map(d=><details key={d.id}>
        <summary>{displayDate(d.date)} · {d.number ?? d.id.slice(0,8)}</summary>
        <p className="notes">{d.notes}</p>{d.journal && <pre>{JSON.stringify(d.journal,null,2)}</pre>}
      </details>)}
      <form onSubmit={e=>{
        e.preventDefault()
        const form = e.currentTarget
        const input = new FormData(form)
        createDay.mutate({path:'days',data:{cultivationId:crop.id,date:input.get('date')||undefined,
          number:Number(input.get('number'))||undefined,notes:input.get('notes')||undefined}},
          {onSuccess:()=>{form.reset();setNotice('Jornada creada')}})
      }}>
        <div className="form-fields"><label>Fecha<input name="date" type="date"/></label>
          <label>Número<input type="number" min="1" name="number"/></label></div>
        <label>Notas de jornada<textarea name="notes"/></label>
        <button className="button secondary" disabled={createDay.isPending}>Agregar jornada</button>
        {createDay.error ? <p role="alert">{createDay.error.message}</p> : <p role="status">{notice}</p>}
      </form>
    </Panel>
  </>
}

function previous(day:string) {
  const date = new Date(day+'T00:00:00Z')
  date.setUTCDate(date.getUTCDate()-1)
  return date.toISOString().slice(0,10)
}

export function CatalogPage() {
  const [params,set] = useSearchParams()
  const id = params.get('id') ?? ''
  const select = (id:string) => set(id ? {id} : {})
  const crops = useQuery(catalog)
  const crop = crops.data?.find(c=>c.id===id)
  return <div className="workspace">
    <Panel><header className="section-heading"><h1>Cultivos</h1>
      {id && <Link className="button" to={'/sesiones/nueva?cultivo='+id}>+ Nueva sesión</Link>}</header>
      <CropSelect value={id} onChange={select} empty="+ Crear un cultivo"/>
      {id && !crop ? <p>Consultando ficha…</p> : <Profile key={id} crop={crop} select={select}/>}
    </Panel>
    {crop && <Periods crop={crop} key={id}/>}
  </div>
}

export function CalendarPage() {
  const settings = useQuery(calendar)
  const today = useCalendarDay()
  const crops = useQuery(catalog)
  const rests = useQuery(plans)
  const configure = useWrite()
  const plan = useWrite()
  const cancel = useWrite()
  const [owner,setOwner] = useState('')
  const [date,setDate] = useState('')
  const [key,setKey] = useState(()=>crypto.randomUUID())
  const [zone,setZone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone)
  const [known,setKnown] = useState('')
  const data = settings.data
  const targetDate = date || today.data
  const history = [...rests.data ?? []].sort((a,b)=>b.targetDate.localeCompare(a.targetDate) || b.plannedAt.localeCompare(a.plannedAt))
  useEffect(()=>{
    if (location.hash && rests.data) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  },[rests.data])
  const timestamp = (value:string) => new Date(value).toLocaleString('es-AR',{timeZone:data?.timeZone})
  function change(id:string,day:string) {
    setOwner(id); setDate(day); setKey(crypto.randomUUID()); plan.reset()
  }
  return <div className="workspace">
    <Panel><h1>Calendario</h1>
      {settings.error && <p role="alert">{settings.error.message}</p>}
      {today.error && <p role="alert">{today.error.message}</p>}
      {data && <p><strong>{data.timeZone}</strong> · Hoy {displayDate(today.data)} · {data.catalogKnownFrom ?
        'Cobertura desde '+displayDate(data.catalogKnownFrom) : 'Cobertura sin confirmar'}</p>}
      {settings.isSuccess && !data?.catalogKnownFrom && <details open={!data}>
        <summary>{data?'Confirmar cobertura del catálogo':'Configurar zona horaria'}</summary>
        <p>La zona y el inicio de la cobertura quedan fijos al guardarlos. Confirmá la cobertura solo después de revisar los períodos de todos tus cultivos.</p>
        <form onSubmit={e=>{e.preventDefault();configure.mutate({path:'calendar',method:'PUT',
          data:{timeZone:data?.timeZone ?? zone,catalogKnownFrom:known||undefined}})}}>
          {!data && <label>Zona IANA<input required value={zone} onChange={e=>setZone(e.target.value)}/></label>}
          <label>Catálogo fiable desde {data?'':'(opcional)'}<input type="date" value={known} required={!!data} max={today.data} onChange={e=>setKnown(e.target.value)}/></label>
          <button className="button" disabled={configure.isPending}>Confirmar configuración</button>
          {configure.error && <p role="alert">{configure.error.message}</p>}
        </form>
      </details>}
    </Panel>
    {today.data && <Panel>
      <h2>Planificar un descanso</h2>
      <p>El descanso conserva la racha. Para planificar por cultivo, revisá primero sus <Link to="/cultivos">períodos de actividad</Link>.</p>
      <form onSubmit={e=>{e.preventDefault();plan.mutate({path:'planned-rests',key,data:{targetDate,
        scope:owner?'cultivation':'global',cultivationId:owner||undefined}}, {onSuccess:()=>setKey(crypto.randomUUID())})}}>
        <div className="form-fields">
          <CropSelect value={owner} onChange={v=>change(v,date)} empty="Global"/>
          <label>Fecha<input required type="date" min={today.data} value={targetDate} onChange={e=>change(owner,e.target.value)}/></label>
        </div>
        <button disabled={plan.isPending} className="button">Confirmar descanso</button>
        {plan.error && <p role="alert">{plan.error.message}</p>}{plan.isSuccess && <p role="status">Descanso guardado</p>}
      </form>
    </Panel>}
    <Panel><h2>Historial de descansos</h2>
      {(rests.error || cancel.error) && <p role="alert">{(rests.error||cancel.error)?.message}</p>}
      {!history.length && <p>Sin descansos registrados.</p>}
      {history.map(p=>{
        const open = today.data && p.targetDate>=today.data
        const replaced = history.some(r=>!r.cancelledAt && r.targetDate===p.targetDate && r.cultivationId===p.cultivationId)
        return <article key={p.id} id={p.id}>
          <strong>{displayDate(p.targetDate)} · {p.cultivationId?cropName(crops.data,p.cultivationId):'Global'}</strong>
          <p>Alta {timestamp(p.plannedAt)} {p.cancelledAt && ' · Cancelado '+timestamp(p.cancelledAt)}</p>
          {open && !p.cancelledAt && <button className="button secondary" disabled={cancel.isPending}
            onClick={()=>cancel.mutate({path:'planned-rests/'+p.id+'/cancel'})}>Cancelar descanso</button>}
          {open && p.cancelledAt && !replaced && <button className="button secondary" onClick={()=>{
            change(p.cultivationId??'',p.targetDate);window.scrollTo(0,0)
          }}>Volver a planificar</button>}
        </article>
      })}
    </Panel>
  </div>
}
