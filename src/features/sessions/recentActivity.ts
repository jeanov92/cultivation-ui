import type { Session } from './api'

export function recentActivity(sessions: readonly Session[], today: string) {
  // Both dates are local calendar dates in YYYY-MM-DD format.
  const eligible = sessions.filter((session) => session.date && session.date <= today && session.status !== 'planned')
  eligible.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || String(b.id).localeCompare(String(a.id)))
  return {
    entries: eligible.slice(0, 3),
    hasFuture: sessions.some(s => s.date && s.date > today),
  }
}
