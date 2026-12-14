import type { Session } from '../sessions/api'
import type { TreeSelection } from './treeCatalog'

export interface Cultivation extends TreeSelection {
  id: string
  count: number
  name: string
  activities: string[]
}

export function catalogCards(crops: {id:string; name:string}[], sessions: Session[]): Cultivation[] {
  const groups = new Map(crops.map(c => [c.id, { count: 0, activities: new Set<string>() }]))
  for (const session of sessions) {
    const group = groups.get(session.cultivationId)
    if (!group) continue
    group.count++
    for (const activity of session.activities ?? []) group.activities.add(activity.name)
  }
  return crops.map(({id, name}) => {
    const group = groups.get(id)!
    return { id, name, count: group.count, activities: [...group.activities] }
  })
}
