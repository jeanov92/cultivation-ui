import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, NavLink, Route, Routes } from 'react-router'
import { LoadError, Panel } from './components/Panels'
import { cultivationNames, sessionList } from './features/sessions/api'
import { SessionDetail, SessionsPage } from './features/sessions/SessionsPage'
import { SessionEditor } from './features/sessions/SessionForm'
import { environments, landscape, treeForCultivation, type TreeAsset } from './features/world/catalog'

type Environment = typeof environments[number]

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

function Home({ selected, onSelect }: { selected: Environment; onSelect: (value: Environment) => void }) {
  const sessions = useQuery(sessionList)
  const names = cultivationNames(sessions.data ?? [])

  return (
    <>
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
      <Panel className="cultivations">
        <div className="section-heading">
          <h2>Mis cultivos</h2>
          <Link className="button" to="/sesiones/nueva">+ Nueva sesión</Link>
        </div>
        {sessions.isPending && <p role="status">Cargando cultivos…</p>}
        {sessions.error && <LoadError error={sessions.error} retry={() => void sessions.refetch()} />}
        {sessions.isSuccess && (names.length ? (
          <ul className="cultivation-grid">
            {names.map((name) => (
              <li key={name} className="cultivation-card">
                <TreeArt tree={treeForCultivation(name)} />
                <h3>{name}</h3>
              </li>
            ))}
          </ul>
        ) : <p>Registra tu primera sesión para ver aquí su cultivo.</p>)}
      </Panel>
    </>
  )
}

export function App() {
  const [selected, setSelected] = useState<Environment>(environments[0])

  return (
    <div className="app-shell">
      <div className="world" aria-hidden="true" style={{ backgroundImage: 'url(' + landscape(selected.file) + ')' }} />
      <aside className="sidebar">
        <Link className="brand" to="/">Mi Cultivo</Link>
        <nav aria-label="Principal">
          <NavLink to="/" end><span aria-hidden="true">⌂</span> Inicio</NavLink>
          <NavLink to="/sesiones"><span aria-hidden="true">▤</span> Sesiones</NavLink>
        </nav>
      </aside>
      <main>
        <Routes>
          <Route index element={<Home selected={selected} onSelect={setSelected} />} />
          <Route path="/sesiones" element={<SessionsPage />} />
          <Route path="/sesiones/nueva" element={<SessionEditor />} />
          <Route path="/sesiones/:id" element={<SessionDetail />} />
          <Route path="/sesiones/:id/editar" element={<SessionEditor />} />
          <Route path="*" element={<Panel><h1>Página inexistente</h1><Link to="/">Ir a Inicio</Link></Panel>} />
        </Routes>
      </main>
    </div>
  )
}
