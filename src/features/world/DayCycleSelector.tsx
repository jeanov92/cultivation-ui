import { environments, landscape, type Environment } from './catalog'

export interface DayCycleSelectorProps {
  selected: Environment
  onSelect: (value: Environment) => void
}

export function DayCycleSelector({ selected, onSelect }: DayCycleSelectorProps) {
  return (
    <fieldset className="cycle">
      <legend className="wood-plaque">El ciclo del día</legend>
      <div className="cycle-options">
        {environments.map((environment) => (
          <label className="cycle-option" key={environment.id}>
            <input type="radio" name="environment" value={environment.id}
              checked={selected.id === environment.id} onChange={() => onSelect(environment)} />
            <span className="cycle-tile">
              <img src={landscape('thumbs/' + environment.file)} alt="" width="224" height="126" />
              <span className="cycle-label">
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <use href={import.meta.env.BASE_URL + 'assets/ui/day-cycle.svg#' + environment.id} />
                </svg>
                {environment.label}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
