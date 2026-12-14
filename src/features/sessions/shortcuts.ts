import type { Session } from './api'

export type SessionPreset = {cultivation: string; activity: string; cultivationId?: string}

export function sessionShortcuts(sessions: readonly (SessionPreset & Pick<Session, "date" | "id">)[]): SessionPreset[] {
  const recent = [...sessions].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || String(b.id).localeCompare(String(a.id)))
  const shortcuts: SessionPreset[] = []
  for (const { cultivation, activity, cultivationId } of recent) {
    if (shortcuts.some((item) => item.cultivationId === cultivationId && item.cultivation === cultivation && item.activity === activity)) continue
    shortcuts.push(cultivationId ? { cultivationId, cultivation, activity } : { cultivation, activity })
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
  return "cultivationId" in state && typeof state.cultivationId === "string" ? { cultivationId: state.cultivationId, cultivation, activity } : { cultivation, activity }
}
