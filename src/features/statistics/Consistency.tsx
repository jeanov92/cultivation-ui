import { displayDate } from '../sessions/api'
import { states, type DayResult } from './report'

export function Consistency({ streak, calendar }: { streak: number; calendar: DayResult[] }) {
  return (
    <div className="consistency">
      <strong>
        <svg viewBox="0 0 16 20" aria-hidden="true">
          <path fill="#692c16" d="M7 0h2v2h2v3h2v4h2v2h1v5h-2v2h-2v2H4v-2H2v-2H0v-6h2V7h2V5h1v4h1V6h1z" />
          <path fill="#d2501a" d="M8 3h1v1h1v3h2v5h2v3h-1v2h-2v1H5v-1H3v-2H2v-4h1V9h1v3h3V9h1z" />
          <path fill="#ffc139" d="M9 9h1v3h1v2h1v2h-1v2H5v-2H4v-3h3v1h1v-3h1z" />
          <path fill="#fff39a" d="M8 14h1v2h1v2H7v-2h1z" />
        </svg>
        {streak} {streak === 1 ? 'día' : 'días'}
      </strong>
      <span>de cultivo continuo</span>
      <ol aria-label="Últimos 14 días, hasta hoy">
        {calendar.map(({ date, state }) => {
          const description = displayDate(date) + ' · ' + states[state]
          const active = state === 'active'
          return (
            <li key={date} title={description} className={active ? 'active' : undefined}>
              <time dateTime={date} className="sr-only">{description}</time>
              <span aria-hidden="true">{active ? '✓' : state === 'plannedRest' ? '☾' : state === 'pending' ? '◷' : Number(date.slice(-2))}</span>
            </li>
          )
        })}
      </ol>
      <small>14 días · ☾ descanso · ◷ en curso</small>
    </div>
  )
}
