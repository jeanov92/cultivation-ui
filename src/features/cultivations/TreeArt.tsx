import { useState } from 'react'
import { treeSources, type TreeSelection } from './treeCatalog'

function TreeImage({ sources }: { sources: string[] }) {
  const [index, setIndex] = useState(0)
  const source = sources[index]

  if (!source) {
    return (
      <svg width="48" height="48" viewBox="0 0 16 16">
        <use href={import.meta.env.BASE_URL + 'assets/ui/navigation.svg#sprout'} />
      </svg>
    )
  }

  return (
    <img key={source} src={import.meta.env.BASE_URL + 'assets/trees/' + source}
      alt="" onError={() => setIndex(index + 1)} />
  )
}

export function TreeArt(selection: TreeSelection) {
  const sources = treeSources(selection)

  return (
    <div className="tree-art" aria-hidden="true">
      <TreeImage key={sources.join('|')} sources={sources} />
    </div>
  )
}
