import { Link } from 'react-router'
import { cropName, type Crop, type Session } from '../sessions/api'
import { sessionShortcuts } from '../sessions/shortcuts'

export function QuickRegistration({ sessions, crops }: { sessions?: Session[]; crops?: Crop[] }) {
  const shortcuts = sessionShortcuts((sessions ?? []).flatMap(s => (s.activities ?? []).map(activity => ({
    activity: activity.name, cultivationId: s.cultivationId, cultivation: cropName(crops, s.cultivationId), date: s.date, id: s.id
  }))))

  return (
    <aside className="dashboard-registration ornamental-frame leafy" aria-label="Registro de sesiones">
      <Link className="button" to="/sesiones/nueva">+ Nueva sesión</Link>
      {shortcuts.length > 0 && (
        <section aria-labelledby="shortcuts-title">
          <h2 id="shortcuts-title">Registro rápido</h2>
          <ul className="session-shortcuts">
            {shortcuts.map((preset) => (
              <li key={JSON.stringify(preset)}>
                <Link to="/sesiones/nueva" state={preset}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <use href={import.meta.env.BASE_URL + 'assets/ui/navigation.svg#calendar'} />
                  </svg>
                  <span>
                    <strong>{preset.activity}</strong>
                    <small>{preset.cultivation}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  )
}
