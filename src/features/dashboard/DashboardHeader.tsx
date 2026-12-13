import { useEffect, useState } from 'react'
import { DayCycleSelector, type DayCycleSelectorProps } from '../world/DayCycleSelector'

function LocalDate() {
  const [today, setToday] = useState(() => new Date())

  useEffect(() => {
    let timer: number

    function refreshDate() {
      window.clearTimeout(timer)
      const now = new Date()
      setToday(now)
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = window.setTimeout(refreshDate, midnight.getTime() - now.getTime())
    }

    refreshDate()
    document.addEventListener('visibilitychange', refreshDate)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refreshDate)
    }
  }, [])

  const label = today.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  const date = `${today.getFullYear()}-${month}-${day}`

  return <time dateTime={date}>{label.charAt(0).toUpperCase() + label.slice(1)}</time>
}

export function DashboardHeader(props: DayCycleSelectorProps) {
  const icons = import.meta.env.BASE_URL + 'assets/ui/navigation.svg'
  return (
    <header className="home-header">
      <div className="welcome">
        <div className="welcome-date">
          <svg viewBox="0 0 16 16" aria-hidden="true"><use href={icons + '#calendar'} /></svg>
          <LocalDate />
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
