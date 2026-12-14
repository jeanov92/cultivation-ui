import { displayDate } from '../sessions/api'
import { formatDuration, type Statistics } from './statistics'

const labels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const palette = ['#53782c', '#815291', '#256579', '#ad5021', '#394985', '#933452']

export function WeeklyRhythm({ week, today }: { week: Statistics['week']; today: string }) {
  const { days, totals, minutes } = week
  if (!minutes) return <p>Sin minutos efectivos positivos informados o calculables esta semana.</p>

  const peak = Math.max(...days.map((day) => day.minutes))
  const ceiling = Math.ceil(peak / 30) * 30
  const colors = new Map(Array.from(totals.keys(), (name, index) => [
    name, palette[index] ?? `hsl(${(index * 137) % 360} 48% 36%)`,
  ]))

  return (
    <>
      <div className="week-chart">
        <div className="week-plot" aria-hidden="true">
          <div className="week-scale">
            <span>{formatDuration(ceiling)}</span>
            <span>{formatDuration(ceiling / 2)}</span>
            <span>0</span>
          </div>
          <div className="week-bars">
            {days.map((day, index) => {
              let base = 0
              const segments = Array.from(colors, ([name, color]) => {
                const duration = day.byCultivation.get(name)
                if (!duration) return null
                base += duration
                return <rect key={name} x="3" y={100 - base * 100 / ceiling}
                  width="18" height={duration * 100 / ceiling} fill={color} />
              })
              return (
                <div key={day.date}>
                  <svg viewBox="0 0 24 100" preserveAspectRatio="none">{segments}</svg>
                  <span className={day.date === today ? 'today' : undefined}>{labels[index]}</span>
                </div>
              )
            })}
          </div>
        </div>
        <ul className="week-legend">
          {Array.from(totals, ([name, duration]) => (
            <li key={name}>
              <span style={{ backgroundColor: colors.get(name) }} aria-hidden="true" />
              <div>{name} <strong>{formatDuration(duration)}</strong></div>
            </li>
          ))}
        </ul>
      </div>
      <details className="week-details">
        <summary>Detalle diario · {formatDuration(minutes)}</summary>
        <ul>
          {days.map(({ date, minutes, byCultivation }, index) => (
            <li key={date}>
              <strong>{labels[index]} <time dateTime={date}>{displayDate(date)}</time></strong>
              {' · '}{date > today ? 'Fecha futura' : formatDuration(minutes)}
              {Array.from(byCultivation, ([name, duration]) => (
                <div key={name}>{name} · {formatDuration(duration)}</div>
              ))}
            </li>
          ))}
        </ul>
      </details>
    </>
  )
}
