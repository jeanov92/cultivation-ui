import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { LoadError, Panel } from '../../components/Panels'
import { cultivationNames, sessionList } from '../sessions/api'
import { environments, landscape, treeForCultivation, type Environment, type TreeAsset } from '../world/catalog'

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
      <header className="home-header">
        <h1>Mundo Vivo</h1>
        <fieldset className="cycle">
          <legend>El ciclo del día</legend>
          <div className="cycle-options">
            {environments.map((environment) => (
              <label className="cycle-option" key={environment.id}>
                <input type="radio" name="environment" value={environment.id}
                  checked={selected.id === environment.id} onChange={() => onSelect(environment)} />
                <span>
                  <img src={landscape(environment.file)} alt="" />
                  <b><span aria-hidden="true">{environment.icon}</span> {environment.label}</b>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </header>

      <aside className="dashboard-registration" aria-label="Registro de sesiones">
        <Link className="button" to="/sesiones/nueva">+ Nueva sesión</Link>
        <section>
          <h2>Registro rápido</h2>
          <p className="pending-label">Próximamente</p>
          <p>Aquí podrás elegir una actividad de tu historial para iniciar el registro.</p>
        </section>
      </aside>

      <section className="cultivations" aria-labelledby="cultivations-title">
        <h2 id="cultivations-title">Mis cultivos</h2>
        {sessions.isPending && <p className="panel" role="status">Cargando cultivos…</p>}
        {sessions.error && (
          <div className="panel">
            <LoadError error={sessions.error} retry={() => void sessions.refetch()} />
          </div>
        )}
        {sessions.isSuccess && (names.length ? (
          <ul className="cultivation-grid">
            {names.map((name) => (
              <li key={name} className="cultivation-card">
                <TreeArt tree={treeForCultivation(name)} />
                <h3>{name}</h3>
              </li>
            ))}
          </ul>
        ) : <p className="panel">Registra tu primera sesión para ver aquí su cultivo.</p>)}
      </section>

      <div className="dashboard-summaries">
        <Panel>
          <h2>Tu ritmo semanal</h2>
          <p className="pending-label">Próximamente</p>
          <p>Tiempo dedicado a cada cultivo durante la semana.</p>
        </Panel>
        <Panel>
          <h2>Constancia</h2>
          <p className="pending-label">Próximamente</p>
          <p>Días de actividad en tu calendario.</p>
        </Panel>
      </div>

      <Panel className="dashboard-activity">
        <h2>Actividad reciente</h2>
        <p>El resumen estará disponible próximamente.</p>
        <Link to="/sesiones">Ver historial de sesiones →</Link>
      </Panel>
    </div>
  )
}
