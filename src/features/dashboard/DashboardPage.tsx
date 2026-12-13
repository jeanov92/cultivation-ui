import { useMemo, type CSSProperties } from 'react'
import { useQuery } from '@tanstack/react-query'
import { LoadError, Panel, PanelHeading } from '../../components/Panels'
import { sessionList } from '../sessions/api'
import { QuickRegistration } from './QuickRegistration'
import { DashboardHeader } from './DashboardHeader'
import { RecentActivity } from './RecentActivity'
import { useLocalDate } from './useLocalDate'
import { CultivationGrid } from '../cultivations/CultivationGrid'
import { groupCultivations } from '../cultivations/selectors'
import { sessionStatistics } from '../statistics/statistics'
import { WeeklyRhythm } from '../statistics/WeeklyRhythm'
import { Consistency } from '../statistics/Consistency'
import { landscape, type Environment } from '../world/catalog'

interface DashboardPageProps {
  selected: Environment
  onSelect: (value: Environment) => void
}

export function DashboardPage({ selected, onSelect }: DashboardPageProps) {
  const sessions = useQuery(sessionList)
  const today = useLocalDate()
  const data = sessions.isSuccess ? sessions.data : undefined
  const statistics = useMemo(() => data?.length ? sessionStatistics(data, today) : null, [data, today])
  const status = sessions.isPending ? 'Cargando sesiones…'
    : sessions.isError ? 'Datos no disponibles. Reintentá la carga en Mis cultivos.'
    : 'Registrá tu primera sesión para ver el resumen.'

  return (
    <div className="dashboard">
      <DashboardHeader today={today} selected={selected} onSelect={onSelect} />

      <div className="registration-column">
        <QuickRegistration sessions={data} />
        {!!data?.length && (
          <div className="glade ornamental-frame" aria-hidden="true"
            style={{ '--scenery': 'url("' + landscape(selected.file) + '")' } as CSSProperties} />
        )}
      </div>

      <section className="cultivations" aria-labelledby="cultivations-title">
        <h2 className="wood-plaque leafy leafy-pair" id="cultivations-title">Mis cultivos</h2>
        {sessions.isPending && <p className="panel" role="status">Cargando cultivos…</p>}
        {sessions.error && (
          <div className="panel">
            <LoadError error={sessions.error} retry={() => void sessions.refetch()} />
          </div>
        )}
        {sessions.isSuccess && <CultivationGrid environment={selected} cultivations={groupCultivations(sessions.data)} />}
      </section>

      <div className="dashboard-summaries">
        <Panel className="leafy">
          <PanelHeading icon="chart">Tu ritmo semanal</PanelHeading>
          {statistics ? <WeeklyRhythm week={statistics.week} today={today} /> : <p>{status}</p>}
        </Panel>
        <Panel>
          <PanelHeading icon="sprout">Constancia</PanelHeading>
          {statistics ? <Consistency {...statistics.consistency} /> : <p>{status}</p>}
        </Panel>
      </div>

      <RecentActivity sessions={sessions} today={today} />
    </div>
  )
}
