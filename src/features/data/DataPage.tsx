import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Panel } from '../../components/Panels'
import { request, responseFor } from '../../api/client'
import { activityName, catalog, cropName, displayDate, sessionList } from '../sessions/api'
import { CropSelect } from '../cultivations/Management'
import { choices, envelope, saveBlob, type Decision, type Review } from './exchange'

const actions:Record<string,string> = {import:'Alta',update:'Corrección',skip:'Omisión',reject:'Rechazo',conflict:'Revisar'}
const reasons:Record<string,string> = {
  LOCAL_DIFFERENCE:'Hay diferencias con el registro local.', POSSIBLE_DUPLICATE:'Hay registros similares. Para vincular, corregí el UUID y sus referencias en el documento y volvé a revisar.',
  RETIRED_ID:'El registro fue eliminado.', INVALID_FIELD:'Campo inválido o faltante.', UNKNOWN_TOTAL:'Se desconoce la duración total.',
  UNKNOWN_DATE:'Falta la fecha.', UNKNOWN_STATUS:'Falta confirmar la realización.', INFERRED_VALUE:'Hay datos inferidos.',
  CALENDAR_NOT_CONFIGURED:'Configurá el calendario para ver el impacto.', MISSING_PARENT:'Falta un cultivo o jornada.',
  RETROACTIVE_REST:'El día del descanso ya cerró.', IMMUTABLE_REST:'El plan local está protegido.',
  PROTECTED_PERIODS:'Gestioná los períodos desde Cultivos.', LOCAL_PLAN_REQUIRED:'Planificá el descanso desde Calendario.'
}
function ImportPanel() {
  const cache = useQueryClient()
  const crops = useQuery(catalog)
  const [document,setDocument] = useState('')
  const [initial,setInitial] = useState<Review>()
  const [review,setReview] = useState<Review>()
  const [decisions,setDecisions] = useState<Record<string,Decision>>({})
  const [accepted,setAccepted] = useState(false)
  const [readError,setReadError] = useState('')
  const operation = useMutation({mutationFn:async (commit:boolean)=>{
    const body = envelope(document,decisions,accepted,commit?review?.previewHash:undefined)
    return request<Review>('/api/imports/'+(commit?'confirm':'preview'),{method:'POST',body})
  },onSuccess: result=>{
    if (initial && initial.previewHash !== result.previewHash && !result.committed) {
      setDecisions({});setAccepted(false);setInitial(undefined);setReview(undefined)
      setReadError('Cambió la información local. Volvé a revisar las decisiones.')
      return
    }
    setReadError('')
    if (!initial) setInitial(result)
    else if (!result.committed) {
      const items = result.items.map(item => {
        const prior = initial.items.find(other => other.path === item.path)
        return prior && decisions[item.id ?? ''] ? prior : item
      })
      setInitial({...result,items})
    }
    setReview(result)
    if (result.committed) void cache.invalidateQueries()
  },onError:()=>setReview(undefined)})
  function change(text:string) {
    setDocument(text);setReview(undefined);setInitial(undefined);setDecisions({});setAccepted(false);setReadError('');operation.reset()
  }
  const report = review ?? initial
  const counts = report?.totals
  return <Panel>
    <h2>Importar historial</h2>
    <p>Elegí un archivo JSON 1.0 o pegá su contenido. Las diferencias se revisan antes de guardar.</p>
    <fieldset disabled={operation.isPending}>
      <label>Archivo de historial<input type="file" accept=".json,application/json" onChange={async e=>{
        const file=e.target.files?.[0]
        e.target.value=''
        if (!file) return
        change('')
        try {
          if(file.size>10485760) throw new Error()
          change(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()))
        } catch { setReadError('Elegí un archivo UTF-8 de hasta 10 MiB.') }
      }}/></label>
      <label>Documento JSON<textarea spellCheck={false} rows={6} value={document} onChange={e=>change(e.target.value)}/></label>
      {readError && <p role="alert">{readError}</p>}
      {!report && <button className="button" disabled={!document.trim()} onClick={()=>operation.mutate(false)}>Vista previa</button>}
      {operation.error && <p role="alert">{operation.error instanceof SyntaxError?'Revisá la sintaxis del JSON.':operation.error.message}</p>}
      {report && counts && <>
        <h3 role="status">{report.committed?'Importación confirmada':review?'Vista previa':'Cambios pendientes de revisión'}</h3>
        <p>Altas {counts.imported} · Correcciones {counts.updated} · Omisiones {counts.skipped} · Rechazos {counts.rejected} · Conflictos {counts.conflicts}</p>
        <details open><summary>Impacto por cultivo</summary>
          {Object.entries(report.impact.after).map(([id,after])=>{
            const before=report.impact.before[id]
            const name = report.items.find(i=>i.id===id)?.proposed?.name
            return <article key={id}><strong>{id==='global'?'Global':String(name??cropName(crops.data,id))}</strong>
              <p>Sesiones {before?.sessions??0} → {after.sessions} · Total {before?.totalMinutes??'—'} → {after.totalMinutes??'—'} min · Efectivo {before?.effectiveMinutes??'—'} → {after.effectiveMinutes??'—'} min · Días activos {before?.activeDays??'—'} → {after.activeDays??'—'} · Racha {before?.streak??'—'} → {after.streak??'—'}</p>
            </article>
          })}
        </details>
        {report.items.map(item=>{
          const id=item.id??''
          const previous = initial?.items.find(i=>i.path===item.path)
          const original = previous && previous.action !== 'reject' ? previous : item
          const options=choices(original)
          return <article key={item.path}>
            <strong>{actions[item.action]} · {item.path}</strong> <small>{id}</small>
            <p>{reasons[item.code]??item.code}</p>
            {original.candidates && <p>Posibles coincidencias · {original.candidates.join(', ')}</p>}
            {(original.proposed || original.local) && <details open={item.action==='conflict'}>
              <summary>Revisar valores</summary><div className="compare">
                {original.local && <div>Local<pre>{JSON.stringify(original.local,null,2)}</pre></div>}
                <div>Propuesta<pre>{JSON.stringify(original.proposed,null,2)}</pre></div>
              </div></details>}
            {!report.committed && id && options.length>0 && <label>Decisión para {item.path}
              <select value={decisions[id]??''} onChange={e=>{
                const next = {...decisions}
                if(e.target.value) next[id]=e.target.value as Decision
                else delete next[id]
                setDecisions(next);setAccepted(false);setReview(undefined)
              }}><option value="">{original.action==='conflict'?'Elegí una opción':'Importar'}</option>
                {options.map(([value,label])=><option key={value} value={value}>{label}</option>)}
              </select>
            </label>}
          </article>
        })}
        {report.warnings.map((w,i)=><p className="notice" key={i}>{w.path} · {reasons[w.code]??w.code}</p>)}
        {!!report.warnings.length && !report.committed && <label className="check">
          <input type="checkbox" checked={accepted} onChange={e=>{setAccepted(e.target.checked);setReview(undefined)}}/>Revisé y acepto las advertencias</label>}
        <div className="actions">
          {!review && <button className="button" onClick={()=>operation.mutate(false)}>Actualizar vista previa</button>}
          {review?.canConfirm && <button className="button" onClick={()=>operation.mutate(true)}>Confirmar importación</button>}
          <button className="button secondary" onClick={()=>saveBlob(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'reporte')}>Descargar reporte</button>
          <button className="button secondary" onClick={()=>change('')}>Limpiar</button>
        </div>
      </>}
    </fieldset>
  </Panel>
}

function SelectionPanel() {
  const [owner,setOwner] = useState('')
  const sessions = useQuery(sessionList)
  const exportFile = useMutation({mutationFn:async (params:URLSearchParams)=>{
    const res=await responseFor('/api/exports?'+params)
    return {content:await res.blob(),omitted:res.headers.get('X-Omitted-Undated-Sessions')}
  },onSuccess:async file=>setText(await file.content.text())})
  const [text,setText] = useState('')
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params=new URLSearchParams()
    for(const [key,value] of new FormData(event.currentTarget)) if(value) params.set(key,String(value))
    if(owner) params.set('cultivationId',owner)
    exportFile.mutate(params)
  }
  return <Panel>
    <h2>Exportar una selección</h2>
    <p>Elegí cultivo, sesión o fechas. Revisá las notas y los datos personales antes de compartir el archivo.</p>
    <form onSubmit={submit} onChange={()=>{exportFile.reset();setText('')}}>
      <fieldset disabled={exportFile.isPending}>
        <div className="form-fields">
          <CropSelect value={owner} onChange={setOwner}/>
          <label>Sesión<select name="sessionId" key={owner}><option value="">Todas</option>
            {sessions.data?.filter(s=>!owner || s.cultivationId===owner).map(s=>
              <option key={s.id} value={s.id}>{displayDate(s.date)} · {activityName(s)} · {s.id.slice(0,8)}</option>)}
          </select></label>
          <label>Desde<input type="date" name="from"/></label>
          <label>Hasta<input type="date" name="through"/></label>
        </div>
        {owner && <label className="check"><input type="checkbox" name="includeGlobalPlans" value="true"/>Incluir planes globales. Omitirlos puede cambiar la racha</label>}
        <label className="check"><input type="checkbox" name="includeUndated" value="true"/>Incluir sesiones, jornadas y entradas sin fecha en el rango</label>
        <button className="button">Revisar selección</button>
      </fieldset>
    </form>
    {exportFile.error && <p role="alert">{exportFile.error.message}</p>}
    {text && exportFile.data && <>
      <p>Sesiones omitidas por falta de fecha · {exportFile.data.omitted}. Una sola sesión incluye únicamente sus registros asociados.</p>
      <pre>{JSON.stringify(JSON.parse(text),null,2)}</pre>
      <button className="button" onClick={()=>saveBlob(exportFile.data.content,'selection')}>Descargar selección</button>
    </>}
  </Panel>
}

type Restore = {token:string; expiresAt:string; counts:Record<string,number>}
function BackupPanel() {
  const cache = useQueryClient()
  const [file,setFile] = useState<File>()
  const [preview,setPreview] = useState<Restore>()
  const download = useMutation({mutationFn:async (index:boolean)=>{
    const response=await responseFor('/api/v2/backups'+(index?'/index':''),{method:index?'GET':'POST'})
    saveBlob(await response.blob(),index?'index':'backup')
    return response.headers.get('X-Backup-SHA256')
  }})
  const restore = useMutation({mutationFn:async (confirm:boolean)=>{
    const response = await request<Restore>('/api/v2/backups/restore/'+(confirm?'confirm':'preview'),
      {method:'POST',body:file,headers:confirm?{'X-Restore-Token':preview!.token}:{}})
    if (confirm) {setPreview(undefined);void cache.invalidateQueries()}
    else setPreview(response)
    return confirm
  }})
  return <Panel><h2>Respaldos e índice</h2>
    <p>Guardá el respaldo y la evidencia de <code>.backup-trust/</code> por separado. El índice reducido contiene identificadores para preparar nuevos archivos.</p>
    <div className="actions">
      <button className="button" disabled={download.isPending} onClick={()=>download.mutate(false)}>Crear respaldo</button>
      <button className="button secondary" disabled={download.isPending} onClick={()=>download.mutate(true)}>Descargar índice</button>
    </div>
    {download.data && <p>SHA-256 · {download.data}</p>}{download.error && <p role="alert">{download.error.message}</p>}
    <details><summary>Restaurar en una base vacía</summary>
      <p>Se verifican el archivo original, la evidencia independiente y el destino vacío, incluido el calendario.</p>
      <fieldset disabled={restore.isPending}>
        <label>Respaldo original<input type="file" accept=".json" onChange={e=>{setFile(e.target.files?.[0]);setPreview(undefined);restore.reset()}}/></label>
        {file && !restore.data && <button className="button secondary" onClick={()=>restore.mutate(false)}>Verificar respaldo</button>}
        {preview && <><pre>{JSON.stringify(preview.counts,null,2)}</pre>
          <button className="button" onClick={()=>restore.mutate(true)}>Confirmar restauración</button></>}
        {restore.error && <p role="alert">{restore.error.message}</p>}{restore.data && <p role="status">Restauración completada.</p>}
      </fieldset>
    </details>
  </Panel>
}
export function DataPage() {
  return <div className="workspace"><Panel><h1>Datos</h1>
    <p>Guardá un respaldo antes de combinar historiales. Los archivos y reportes pueden incluir contenido privado.</p></Panel>
    <ImportPanel/><SelectionPanel/><BackupPanel/></div>
}
