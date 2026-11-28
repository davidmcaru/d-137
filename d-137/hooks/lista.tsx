// La zona de una lista con su propio scroll (la de «Entregado»; 28-nov: «el scroll solo en medio, en la lista de
// archivos»): no pinta nada y le dice al mod si el ratón está encima (ui.message, en register.tsx), para que la rueda
// mueva la lista y no el panel. Como mapa.tsx, corre en el escritorio, sin $: solo avisa
import type { ClientModule } from 'claude-code'

// Las zonas con el ratón encima: fuera de la función, que se vuelve a llamar con cada redibujo
const DENTRO = new Set<string>()

const Lista: ClientModule<{ id: string }> = (props, surface) => {
  surface.onPointer(e => {
    if (e.type === 'leave') {
      if (DENTRO.delete(props.id)) surface.post({ lista: props.id, dentro: false })
    } else if (!DENTRO.has(props.id)) {
      DENTRO.add(props.id)
      surface.post({ lista: props.id, dentro: true })
    }
  })
  const { Box } = surface.elements
  return <Box width="100%" height="100%" />
}

export default Lista
