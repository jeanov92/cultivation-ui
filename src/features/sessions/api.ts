import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError, request } from '../../api/client'

export type Period = { from: string; until?: string }
export type Crop = { id: string; name: string; activePeriods: Period[]; description?: string; purpose?: string
  goals?: string[]; preferences?: string[]; commitments?: string[]; notes?: string; createdOn?: string }
export type Day = { id: string; cultivationId: string; date?: string; number?: number; notes?: string; journal?: Record<string,string> }
export type Activity = { name: string; effectiveMinutes?: number; notes?: string; [key: string]: unknown }
export type Quality = 'exact' | 'estimated' | 'inferred'
export type SessionInput = {
  cultivationId: string; dayId?: string; status?: 'completed' | 'planned'; date?: string
  activities?: Activity[]; totalMinutes?: number; breakMinutes?: number; effectiveMinutes?: number
  startedAt?: string; endedAt?: string; timeZone?: string; journal?: Record<string,string>; notes?: string
  meta: { source: string; reference?: string; quality?: Record<string, Quality> }; minuteSources?: Record<string,string>
}
export type Session = SessionInput & {
  id: string; version: number; resolvedEffectiveMinutes?: number; effectiveOrigin: string
  effectiveQuality?: Quality; warnings: string[]
}

export type Plan = {id: string; targetDate: string; cultivationId?: string; plannedAt: string; cancelledAt?: string; timeZone: string}
export type Calendar = {timeZone: string; catalogKnownFrom?: string}

export const base = '/api/v2/'
export function query<T>(path: string) {
  return queryOptions({ queryKey: [path], queryFn: ({ signal }) => request<T>(base + path, { signal }) })
}
export const catalog = query<Crop[]>('cultivations')
export const days = query<Day[]>('days')
export const plans = query<Plan[]>('planned-rests')
export const sessionList = query<Session[]>('sessions')
export const sessionDetail = (id: string) => query<Session>('sessions/' + encodeURIComponent(id))
export const calendar = queryOptions({ queryKey: ['calendar'], queryFn: async () => {
  try { return await request<Calendar>(base + 'calendar') }
  catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}})

export function useWrite<T = unknown>() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: ({ path, method = 'POST', data, key }: {path: string; method?: string; data?: unknown; key?: string}) =>
      request<T>(base + path, { method, body: JSON.stringify(data), headers: key ? { 'Idempotency-Key': key } : {} }),
    onSuccess: () => cache.invalidateQueries(),
  })
}

export function cropName(crops: Crop[] | undefined, id: string) {
  const name = crops?.find(c => c.id === id)?.name
  if (!name) return id
  return crops?.some(c => c.id !== id && c.name === name) ? name + ' · ' + id.slice(0, 8) : name
}
export function activityName(row: Session) { return row.activities?.map(a => a.name).join(' + ') || 'Sin actividad detallada' }
export function displayDate(date?: string) { return date ? date.split('-').reverse().join('/') : 'Sin fecha' }
export function minutes(value?: number | null) { return value == null ? 'Desconocido' : value + ' min' }
export function statusName(row: Session) {
  return row.status === 'completed' ? 'Realizada' : row.status === 'planned' ? 'Prevista' : 'Sin confirmar'
}
