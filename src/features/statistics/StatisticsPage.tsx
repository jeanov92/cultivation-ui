import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Panel } from '../../components/Panels'
import { CropSelect } from '../cultivations/Management'
import { useCalendarDay } from '../dashboard/useLocalDate'
import { displayDate, minutes } from '../sessions/api'
import { states, useReport } from './report'

const causes:Record<string,string> = {GLOBAL_PLAN:'Plan global', OWN_PLAN:'Plan propio', ALL_PLANNED:'Todos los cultivos activos con descanso', SCHEDULED:'Descanso previsto'}
const metrics:Record<string,string> = {effectiveMinutes:'Minutos efectivos',totalMinutes:'Minutos totales',sessionCount:'Sesiones',activeDays:'Días activos'}

export function StatisticsPage() {
  const [params] = useSearchParams()
  const [owner,setOwner] = useState(params.get('cultivo')??'')
  const [from,setFrom] = useState(params.get('desde')??'')
  const [through,setThrough] = useState(params.get('hasta')??'')
  const today = useCalendarDay()
  const result = useReport(owner,from,through)
  const data = result.data
  const p = data?.progress
  return <div className="workspace">
    <Panel>
      <h1>Estadísticas</h1>
      <div className="filters">
        <CropSelect value={owner} onChange={setOwner}/>
        <label>Desde<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
        <label>Hasta<input type="date" value={through} onChange={e=>setThrough(e.target.value)}/></label>
      </div>
      {!today.data && <Link to="/calendario">Revisar el calendario</Link>}
      {result.error && <p role="alert">{result.error.message}</p>}
      {data && p && <>
        <p>{displayDate(data.from)} — {displayDate(data.through)} · {data.timeZone} · hoy {displayDate(data.today)}</p>
        <div className="numbers">
          <div><strong>{data.streak}</strong>Racha al corte</div>
          <div><strong>{data.activeDays}</strong>Días activos</div>
          <div><strong>{p.sessions}</strong>Sesiones realizadas</div>
          <div><strong>{minutes(p.totalMinutes)}</strong>Total · {p.withTotal} de {p.sessions}</div>
          <div><strong>{minutes(p.breakMinutes)}</strong>Pausas · {p.withBreak} de {p.sessions}</div>
          <div><strong>{minutes(p.effectiveMinutes)}</strong>Efectivo · {p.withEffective} de {p.sessions}</div>
        </div>
        <p>Efectivo informado · {p.withEffective-p.calculated} de {p.sessions}. Calculado · {p.calculated} de {p.sessions}. Efectivo con precisión exacta declarada · {p.exactCount ? minutes(p.exactEffectiveMinutes) : 'Desconocido'}.</p>
        <p>{p.inferredDates} fechas inferidas en el rango. En todo el historial hay {data.undated} sesiones sin fecha y {data.unknownStatus} sin realización confirmada.</p>
        {!data.completeCoverage && <p className="notice">Cobertura incompleta. Sin catálogo fiable para una fecha, solo un plan global explícito protege la racha global.</p>}
      </>}
    </Panel>
    {data && <Panel><h2>Constancia diaria</h2>
      <div className="table-scroll"><table>
        <thead><tr><th>Fecha</th><th>Estado</th><th>Racha</th><th>Detalle</th></tr></thead>
        <tbody>{data.days.map(day=><tr key={day.date}>
          <td>{displayDate(day.date)}</td><td>{states[day.state]}{day.paused && ' · En pausa'}{day.provisional && ' · Provisional'}</td>
          <td>{day.state==='future' || day.paused ? '—' : day.streak}</td>
          <td>{causes[day.cause]}{day.state==='active' && day.planIds.length>0 && 'Descanso previsto, hubo actividad'}
            {day.sessionIds.map((id,i)=><Link key={id} to={'/sesiones/'+id}> Sesión {i+1}</Link>)}
            {day.planIds.map((id,i)=><Link key={id} to={'/calendario#'+id}> Plan {i+1}</Link>)}
          </td>
        </tr>)}</tbody>
      </table></div>
    </Panel>}
    {!!data?.references.length && <Panel><h2>Conciliación de referencias</h2>
      <p>Cada referencia usa su propio período y el ámbito seleccionado.</p>
      {data.references.map(r=><article key={r.id}><strong>{metrics[r.metric]} · {displayDate(r.from)} — {displayDate(r.through)}</strong>
        <p>Declarado {r.declared} · {r.calculated == null ? 'Pendiente de conciliación' : 'Calculado '+r.calculated+' · Diferencia '+r.difference}
          {r.partial && ' · Cobertura parcial'}</p>
      </article>)}
    </Panel>}
  </div>
}
