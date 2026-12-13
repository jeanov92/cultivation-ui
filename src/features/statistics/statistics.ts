import type { Session } from '../sessions/api'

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

function consistency(activeDates: Set<string>, today: string) {
  let date = activeDates.has(today) ? today : shiftDate(today, -1)
  let streak = 0
  while (activeDates.has(date)) {
    streak++
    date = shiftDate(date, -1)
  }

  const calendar = Array.from({ length: 14 }, (_, index) => {
    const date = shiftDate(today, index - 13)
    return { date, active: activeDates.has(date) }
  })
  return { streak, calendar }
}

export function sessionStatistics(sessions: readonly Session[], today: string) {
  const days = weekDays(today)
  const totals = new Map<string, number>()
  const seen = new Set<number>()
  const activeDates = new Set<string>()
  let minutes = 0

  for (const session of sessions) {
    const { id, date, cultivation, durationInMinutes: duration } = session
    if (seen.has(id) || date > today || duration <= 0) continue
    seen.add(id)
    activeDates.add(date)

    const day = days.find((item) => item.date === date)
    if (!day) continue
    day.minutes += duration
    day.byCultivation.set(cultivation, (day.byCultivation.get(cultivation) ?? 0) + duration)
    totals.set(cultivation, (totals.get(cultivation) ?? 0) + duration)
    minutes += duration
  }

  return {
    week: { days, totals, minutes },
    consistency: consistency(activeDates, today),
  }
}

export type Statistics = ReturnType<typeof sessionStatistics>

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (!hours) return minutes + ' min'
  return hours + ' h' + (remainder ? ' ' + remainder + ' min' : '')
}
