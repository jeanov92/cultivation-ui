import type { Session } from './api'

export type SessionPreset = Pick<Session, 'cultivation' | 'activity'>

export function sessionShortcuts(sessions: readonly Session[]): SessionPreset[] {
  const recent = [...sessions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  const shortcuts: SessionPreset[] = []
  for (const { cultivation, activity } of recent) {
    if (shortcuts.some((item) => item.cultivation === cultivation && item.activity === activity)) continue
    shortcuts.push({ cultivation, activity })
    if (shortcuts.length === 4) break
  }
  return shortcuts
}

export function readPreset(state: unknown): SessionPreset | undefined {
  if (!state || typeof state !== 'object') return
  if (!('cultivation' in state && 'activity' in state)) return
  const { cultivation, activity } = state
  if (typeof cultivation !== 'string' || typeof activity !== 'string') return
  if (!cultivation.trim() || !activity.trim() || cultivation.length > 255 || activity.length > 255) return
  return { cultivation, activity }
}
