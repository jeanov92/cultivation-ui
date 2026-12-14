import { useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'

const destinations = [
  { label: 'Inicio', icon: 'home', to: '/' },
  { label: 'Cultivos', icon: 'sprout', to: '/cultivos' },
  { label: 'Sesiones', icon: 'calendar', to: '/sesiones' },
  { label: 'Calendario', icon: 'book', to: '/calendario' },
  { label: 'Estadísticas', icon: 'chart', to: '/estadisticas' },
  { label: 'Logros', icon: 'shield' },
  { label: 'Datos', icon: 'gear', to: '/datos' },
] as const

type IconName = typeof destinations[number]['icon'] | 'lock' | 'menu' | 'close'

function NavIcon({ name }: { name: IconName }) {
  return (
    <svg className="nav-icon" width="28" height="28" viewBox="0 0 16 16" aria-hidden="true">
      <use href={import.meta.env.BASE_URL + 'assets/ui/navigation.svg#' + name} />
    </svg>
  )
}

export function Sidebar() {
  const [expanded, setExpanded] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  function closeMenu() {
    if (expanded) {
      setExpanded(false)
      toggle.current?.focus({ preventScroll: true })
    }
  }

  return (
    <aside className="sidebar" onKeyDown={(event) => {
      if (event.key === 'Escape') closeMenu()
    }}>
      <Link className="brand" to="/" onClick={closeMenu}>Mi Cultivo</Link>
      <button ref={toggle} type="button" className="nav-toggle"
        aria-controls="primary-nav" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <NavIcon name={expanded ? 'close' : 'menu'} />
        {expanded ? 'Cerrar' : 'Menú'}
      </button>
      <nav id="primary-nav" aria-label="Principal">
        <ul>
          {destinations.map((item) => (
            <li key={item.icon}>
              {'to' in item ? (
                <NavLink className="nav-item" to={item.to} end={item.to === '/'} onClick={closeMenu}>
                  <NavIcon name={item.icon} />
                  {item.label}
                </NavLink>
              ) : (
                <span className="nav-item nav-pending">
                  <NavIcon name={item.icon} />
                  {item.label}
                  <NavIcon name="lock" />
                  <span className="sr-only"> (próximamente)</span>
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="nav-key" aria-hidden="true"><NavIcon name="lock" /> Próximamente</p>
      </nav>
    </aside>
  )
}
