import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { request } from '../../api/client'

export interface SessionInput {
  cultivation: string
  activity: string
  date: string
  durationInMinutes: number
  notes: string | null
}

export interface Session extends SessionInput {
  id: number
}

const endpoint = '/api/sessions'
const listKey = ['sessions', 'list'] as const
const detailKey = (id: string) => ['sessions', 'detail', id] as const
const sessionUrl = (id: string) => endpoint + '/' + encodeURIComponent(id)

export const sessionList = queryOptions({
  queryKey: listKey,
  queryFn: ({ signal }) => request<Session[]>(endpoint, { signal }),
})

export const sessionDetail = (id: string) => queryOptions({
  queryKey: detailKey(id),
  queryFn: ({ signal }) => request<Session>(sessionUrl(id), { signal }),
})

export function useSaveSession(id?: string) {
  const cache = useQueryClient()

  return useMutation({
    mutationFn: (input: SessionInput | Partial<SessionInput>) => request<Session>(
      id ? sessionUrl(id) : endpoint,
      { method: id ? 'PATCH' : 'POST', body: JSON.stringify(input) },
    ),
    onSuccess: async (session) => {
      const key = detailKey(String(session.id))
      await cache.cancelQueries({ queryKey: key })
      cache.setQueryData(key, session)
      void cache.invalidateQueries({ queryKey: listKey })
    },
  })
}

export function useDeleteSession(id: string) {
  const cache = useQueryClient()

  return useMutation({
    mutationFn: () => request<void>(sessionUrl(id), { method: 'DELETE' }),
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: listKey })
      void cache.invalidateQueries({ queryKey: detailKey(id), refetchType: 'none' })
    },
  })
}

export function cultivationNames(sessions: Session[]) {
  return [...new Set(sessions.map(({ cultivation }) => cultivation))]
}

export function displayDate(date: string) {
  const [year, month, day] = date.split('-')
  return day + '/' + month + '/' + year
}
