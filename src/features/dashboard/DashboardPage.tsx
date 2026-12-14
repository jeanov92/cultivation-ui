import { useMemo, type CSSProperties } from 'react'
import { useQuery } from '@tanstack/react-query'
import { LoadError, Panel, PanelHeading } from '../../components/Panels'
import { catalog, cropName, sessionList } from '../sessions/api'
import { QuickRegistration } from './QuickRegistration'
import { DashboardHeader } from './DashboardHeader'
import { RecentActivity } from './RecentActivity'
import { useLocalDate } from './useLocalDate'
import { CultivationGrid } from '../cultivations/CultivationGrid'
import { catalogCards } from '../cultivations/selectors'
import { useReport } from '../statistics/report'
import { Link } from 'react-router'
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
  const crops = useQuery(catalog)
  const report = useReport()
  const today = useLocalDate()
  const data = sessions.isSuccess ? sessions.data : undefined
  const statistics = useMemo(() => report.data && crops.data
    ? sessionStatistics(report.data.days, report.data.today, id => cropName(crops.data, id)) : null, [report.data, crops.data])
  const status = report.error?.message ?? 'Configurá el calendario para ver el progreso.'

  return (
    <div className="dashboard">
      <DashboardHeader today={today} selected={selected} onSelect={onSelect} />

      <div className="registration-column">
        <QuickRegistration sessions={data} crops={crops.data} />
        {!!data?.length && (
          <div className="glade ornamental-frame" aria-hidden="true"
            style={{ '--scenery': 'url("' + landscape(selected.file) + '")' } as CSSProperties} />
        )}
      </div>

      <section className="cultivations" aria-labelledby="cultivations-title">
        <h2 className="wood-plaque leafy leafy-pair" id="cultivations-title">Mis cultivos</h2>
        {crops.isPending && <p className="panel" role="status">Cargando cultivos…</p>}
        {crops.error && (
          <div className="panel">
            <LoadError error={crops.error} retry={() => void crops.refetch()} />
          </div>
        )}
        {crops.isSuccess && <CultivationGrid environment={selected} cultivations={catalogCards(crops.data, data ?? [])} />}
      </section>

      <div className="dashboard-summaries">
        <Panel className="leafy">
          <PanelHeading icon="chart">Ritmo semanal · efectivo</PanelHeading>
          {statistics ? <WeeklyRhythm week={statistics.week} today={today} /> : <p><Link to="/calendario">{status}</Link></p>}
        </Panel>
        <Panel>
          <PanelHeading icon="sprout">Constancia</PanelHeading>
          {report.data ? <Consistency streak={report.data.streak} calendar={report.data.days} /> : <p><Link to="/calendario">{status}</Link></p>}
        </Panel>
      </div>

      <RecentActivity sessions={sessions} today={today} />
    </div>
  )
}
