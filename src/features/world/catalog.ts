export const environments = [
  { id: 'morning', label: 'Mañana', file: 'morning.webp' },
  { id: 'afternoon', label: 'Tarde', file: 'afternoon.webp' },
  { id: 'sunset', label: 'Atardecer', file: 'sunset.webp' },
  { id: 'night', label: 'Noche', file: 'night.webp' },
] as const

export type Environment = typeof environments[number]

export function landscape(file: string) {
  return import.meta.env.BASE_URL + 'assets/world/' + file
}
