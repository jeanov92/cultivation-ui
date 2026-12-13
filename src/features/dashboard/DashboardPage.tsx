import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { LoadError, Panel, PanelHeading } from '../../components/Panels'
import { cultivationNames, sessionList } from '../sessions/api'
import { DashboardHeader } from './DashboardHeader'
import { treeForCultivation, type Environment, type TreeAsset } from '../world/catalog'

interface DashboardPageProps {
  selected: Environment
  onSelect: (value: Environment) => void
}

function TreeArt({ tree }: { tree: TreeAsset }) {
  const [failedImage, setFailedImage] = useState<string>()

  return (
    <div className="tree-art" aria-hidden="true">
      {tree.image && failedImage !== tree.image
        ? <img src={tree.image} alt="" onError={() => setFailedImage(tree.image)} />
        : <span className={'tree-shape ' + tree.id}><i /></span>}
    </div>
  )
}

export function DashboardPage({ selected, onSelect }: DashboardPageProps) {
  const sessions = useQuery(sessionList)
  const names = cultivationNames(sessions.data ?? [])

  return (
    <div className="dashboard">
      <DashboardHeader selected={selected} onSelect={onSelect} />

      <aside className="dashboard-registration ornamental-frame leafy" aria-label="Registro de sesiones">
        <Link className="button" to="/sesiones/nueva">+ Nueva sesión</Link>
        <section>
          <h2>Registro rápido</h2>
          <p className="pending-label">Próximamente</p>
          <p>Aquí podrás elegir una actividad de tu historial para iniciar el registro.</p>
        </section>
      </aside>

      <section className="cultivations" aria-labelledby="cultivations-title">
        <h2 className="wood-plaque leafy leafy-pair" id="cultivations-title">Mis cultivos</h2>
        {sessions.isPending && <p className="panel" role="status">Cargando cultivos…</p>}
        {sessions.error && (
          <div className="panel">
            <LoadError error={sessions.error} retry={() => void sessions.refetch()} />
          </div>
        )}
        {sessions.isSuccess && (names.length ? (
          <ul className="cultivation-grid">
            {names.map((name) => (
              <li key={name} className="cultivation-card ornamental-frame">
                <TreeArt tree={treeForCultivation(name)} />
                <h3>{name}</h3>
              </li>
            ))}
          </ul>
        ) : <p className="panel">Registra tu primera sesión para ver aquí su cultivo.</p>)}
      </section>

      <div className="dashboard-summaries">
        <Panel className="leafy">
          <PanelHeading icon="chart">Tu ritmo semanal</PanelHeading>
          <p className="pending-label">Próximamente</p>
          <p>Tiempo dedicado a cada cultivo durante la semana.</p>
        </Panel>
        <Panel>
          <PanelHeading icon="sprout">Constancia</PanelHeading>
          <p className="pending-label">Próximamente</p>
          <p>Días de actividad en tu calendario.</p>
        </Panel>
      </div>

      <Panel className="dashboard-activity">
        <PanelHeading icon="book">Actividad reciente</PanelHeading>
        <p>El resumen estará disponible próximamente.</p>
        <Link to="/sesiones">Ver historial de sesiones →</Link>
      </Panel>
    </div>
  )
}
