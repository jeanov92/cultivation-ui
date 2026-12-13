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

export interface TreeAsset {
  id: string
  image?: string
}

const oak: TreeAsset = { id: 'oak' }
const jacaranda: TreeAsset = { id: 'jacaranda' }
const treeCatalog = [oak, jacaranda]
const treeAssignments = new Map<string, string>()

export function treeForCultivation(name: string) {
  const assigned = treeCatalog.find((tree) => tree.id === treeAssignments.get(name))
  const seed = Array.from(name).reduce((sum, character) => sum + character.codePointAt(0)!, 0)
  return assigned ?? treeCatalog[seed % treeCatalog.length]
}
