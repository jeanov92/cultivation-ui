import type { Session } from './api'

export function recentActivity(sessions: readonly Session[], today: string) {
  // Both dates are local calendar dates in YYYY-MM-DD format.
  const eligible = sessions.filter((session) => session.date <= today)
  eligible.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  return {
    entries: eligible.slice(0, 3),
    hasFuture: eligible.length < sessions.length,
  }
}
