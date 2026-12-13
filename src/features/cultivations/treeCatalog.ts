export interface TreeSpecies {
  readonly id: string
  readonly label: string
  readonly thumbnail: string
  readonly image?: string
  readonly variants?: readonly { id: string; image: string }[]
}

export interface TreeSelection {
  speciesId?: string
  variantId?: string
}

// Paths are relative to public/assets/trees. Thumbnails do not double as card art.
export const treeCatalog: readonly TreeSpecies[] = [
  { id: 'oak', label: 'Roble', thumbnail: 'oak/thumbnail.svg', image: 'oak/base.svg' },
  { id: 'jacaranda', label: 'Jacarandá', thumbnail: 'jacaranda/thumbnail.svg', image: 'jacaranda/base.svg' },
]

export const neutralTree = 'neutral.svg'

export function treeSources({ speciesId, variantId }: TreeSelection, catalog = treeCatalog) {
  const species = catalog.find((entry) => entry.id === speciesId)
  const variant = species?.variants?.find((entry) => entry.id === variantId)
  const sources = [variant?.image, species?.image, neutralTree]
  return [...new Set(sources.filter((source): source is string => Boolean(source)))]
}
