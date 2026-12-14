import { Link } from 'react-router'
import type { CSSProperties } from 'react'
import { landscape, type Environment } from '../world/catalog'
import type { Cultivation } from './selectors'
import { TreeArt } from './TreeArt'

function CultivationCard({ cultivation }: { cultivation: Cultivation }) {
  const { name, activities, speciesId, variantId } = cultivation
  return (
    <li className="cultivation-card ornamental-frame">
      <TreeArt speciesId={speciesId} variantId={variantId} />
      <div className="cultivation-info">
        <svg className="cultivation-badge" viewBox="0 0 16 16" aria-hidden="true">
          <use href={import.meta.env.BASE_URL + 'assets/ui/navigation.svg#sprout'} />
        </svg>
        <h3><Link to={'/cultivos?id=' + cultivation.id}>{name}</Link></h3>
        {cultivation.count === 0 && <p>Sin sesiones · <Link to={'/sesiones/nueva?cultivo=' + cultivation.id}>Registrar</Link></p>}
        <p>{activities.slice(0, 2).join(' · ')}</p>
        {activities.length > 2 && (
          <details>
            <summary>Más actividades</summary>
            <p>{activities.slice(2).join(' · ')}</p>
          </details>
        )}
      </div>
    </li>
  )
}

interface CultivationGridProps {
  cultivations: Cultivation[]
  environment: Environment
}

export function CultivationGrid({ cultivations, environment }: CultivationGridProps) {
  if (!cultivations.length) {
    return <p className="panel"><Link to="/cultivos">Creá tu primer cultivo</Link></p>
  }

  const scenery = { '--scenery': 'url("' + landscape(environment.file) + '")' } as CSSProperties
  return (
    <ul className="cultivation-grid" style={scenery}>
      {cultivations.map((cultivation) => (
        <CultivationCard key={cultivation.id} cultivation={cultivation} />
      ))}
    </ul>
  )
}
