import { CatalogPage, CalendarPage } from './features/cultivations/Management'
import { StatisticsPage } from './features/statistics/StatisticsPage'
import { DataPage } from './features/data/DataPage'
import { useState } from 'react'
import { Link, Route, Routes } from 'react-router'
import { AppShell } from './components/layout/AppShell'
import { Panel } from './components/Panels'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { SessionDetail, SessionsPage } from './features/sessions/SessionsPage'
import { SessionEditor } from './features/sessions/SessionForm'
import { environments, type Environment } from './features/world/catalog'

export function App() {
  const [selected, setSelected] = useState<Environment>(environments[0])

  return (
    <AppShell selected={selected}>
      <Routes>
        <Route index element={<DashboardPage selected={selected} onSelect={setSelected} />} />
        <Route path="/sesiones" element={<SessionsPage />} />
        <Route path="/sesiones/nueva" element={<SessionEditor />} />
        <Route path="/sesiones/:id" element={<SessionDetail />} />
        <Route path="/sesiones/:id/editar" element={<SessionEditor />} />
        <Route path="/cultivos" element={<CatalogPage />} />
        <Route path="/calendario" element={<CalendarPage />} />
        <Route path="/estadisticas" element={<StatisticsPage />} />
        <Route path="/datos" element={<DataPage />} />
        <Route path="*" element={<Panel><h1>Página inexistente</h1><Link to="/">Ir a Inicio</Link></Panel>} />
      </Routes>
    </AppShell>
  )
}
