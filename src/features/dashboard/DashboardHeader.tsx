import { DayCycleSelector, type DayCycleSelectorProps } from '../world/DayCycleSelector'

export function DashboardHeader({ today, ...props }: DayCycleSelectorProps & { today: string }) {
  const label = new Date(today + 'T00:00:00').toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
  const icons = import.meta.env.BASE_URL + 'assets/ui/navigation.svg'
  return (
    <header className="home-header">
      <div className="welcome">
        <div className="welcome-date">
          <svg viewBox="0 0 16 16" aria-hidden="true"><use href={icons + '#calendar'} /></svg>
          <time dateTime={today}>{label.charAt(0).toUpperCase() + label.slice(1)}</time>
        </div>
        <h1>¡Hola!</h1>
        <p>
          <svg viewBox="0 0 16 16" aria-hidden="true"><use href={icons + '#sprout'} /></svg>
          ¿Qué vas a cultivar hoy?
        </p>
      </div>
      <DayCycleSelector {...props} />
    </header>
  )
}
