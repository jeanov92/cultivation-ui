import { useQuery } from '@tanstack/react-query'
import { calendar, query } from '../sessions/api'

export function useCalendarDay() {
  const settings = useQuery(calendar)
  return useQuery({ ...query<string>('calendar/today'), enabled: !!settings.data,
    refetchInterval: 30000, refetchOnWindowFocus: 'always' })
}

export function useLocalDate() {
  const day = useCalendarDay()
  return day.data ?? new Intl.DateTimeFormat('sv-SE').format(new Date())
}
