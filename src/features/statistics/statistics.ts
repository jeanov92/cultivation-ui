import type { DayResult } from './report'

// Use UTC arithmetic on calendar dates to avoid skipped or repeated hours at DST boundaries.
function shiftDate(date: string, offset: number) {
  const day = new Date(date + 'T00:00:00Z')
  day.setUTCDate(day.getUTCDate() + offset)
  return day.toISOString().slice(0, 10)
}

function weekDays(today: string) {
  const dayIndex = (new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7
  return Array.from({ length: 7 }, (_, index) => ({
    date: shiftDate(today, index - dayIndex),
    minutes: 0,
    byCultivation: new Map<string, number>(),
  }))
}

export function sessionStatistics(records: DayResult[], today: string, name: (id: string) => string) {
  const days = weekDays(today)
  const totals = new Map<string, number>()
  let minutes = 0
  for (const day of days) {
    const record = records.find(row => row.date === day.date)
    if (!record || day.date > today) continue
    for (const [id, value] of Object.entries(record.effectiveByCultivation)) {
      const label = name(id)
      day.byCultivation.set(label, value)
      day.minutes += value
      minutes += value
      totals.set(label, (totals.get(label) ?? 0) + value)
    }
  }
  return { week: { days, totals, minutes } }
}

export type Statistics = ReturnType<typeof sessionStatistics>

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (!hours) return minutes + ' min'
  return hours + ' h' + (remainder ? ' ' + remainder + ' min' : '')
}
