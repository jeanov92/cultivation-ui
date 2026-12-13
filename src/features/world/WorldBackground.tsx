import { useState } from 'react'
import { landscape, type Environment } from './catalog'

export function WorldBackground({ selected }: { selected: Environment }) {
  const [visible, setVisible] = useState(selected)

  function reveal(image: HTMLImageElement) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(selected)
      return
    }

    const fade = image.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 280, easing: 'ease-out', fill: 'forwards',
    })
    fade.onfinish = () => {
      // A newer selection can unmount this layer before its animation ends.
      if (image.isConnected) setVisible(selected)
    }
  }

  return (
    <div className="world" aria-hidden="true" style={{ backgroundImage: 'url(' + landscape(visible.file) + ')' }}>
      {selected.id !== visible.id && (
        <img key={selected.id} src={landscape(selected.file)} alt=""
          onLoad={(event) => reveal(event.currentTarget)} />
      )}
    </div>
  )
}
