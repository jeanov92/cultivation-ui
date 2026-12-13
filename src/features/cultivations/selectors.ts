import type { Session } from '../sessions/api'
import type { TreeSelection } from './treeCatalog'

export interface Cultivation extends TreeSelection {
  name: string
  activities: string[]
}

export function groupCultivations(sessions: readonly Session[]): Cultivation[] {
  const groups = new Map<string, Set<string>>()
  for (const { cultivation, activity } of sessions) {
    const activities = groups.get(cultivation)
    if (activities) activities.add(activity)
    else groups.set(cultivation, new Set([activity]))
  }

  return Array.from(groups, ([name, activities]) => ({ name, activities: [...activities] }))
}
