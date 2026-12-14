import { useQuery } from '@tanstack/react-query'
import { query } from '../sessions/api'
import { useCalendarDay } from '../dashboard/useLocalDate'

export type DayResult = {
  date: string; state: 'active'|'inactive'|'pending'|'future'|'plannedRest'; cause: string; provisional: boolean
  covered: boolean; paused: boolean; streak: number; sessionIds: string[]; planIds: string[]
  effectiveByCultivation: Record<string, number>
}
export type Report = {
  today: string; timeZone: string; streak: number; activeDays: number; undated: number; unknownStatus: number
  completeCoverage: boolean; days: DayResult[]; from: string; through: string
  progress: { sessions: number; totalMinutes: number|null; withTotal: number; breakMinutes: number|null; withBreak: number
    effectiveMinutes: number|null; withEffective: number; calculated: number; exactEffectiveMinutes: number; exactCount: number; inferredDates: number }
  references: {id: string; metric: string; from?: string; through?: string; declared: number
    calculated: number|null; difference: number|null; partial: boolean}[]
}
export const states = {active:'✓ Actividad', inactive:'– Inactivo', pending:'◷ En curso', future:'· Futuro', plannedRest:'☾ Descanso'}
export function useReport(crop = '', from = '', through = '') {
  const day = useCalendarDay()
  const params = new URLSearchParams()
  if (crop) { params.set('scope', 'cultivation'); params.set('cultivationId', crop) }
  if (from) params.set('from', from)
  if (through) params.set('through', through)
  const options = query<Report>('statistics/consistency?' + params)
  return useQuery({ ...options, queryKey: [...options.queryKey, day.data ?? ''], enabled: !!day.data })
}
