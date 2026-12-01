// Las casillas de «Cuándo lo usas», pulsables una a una (28-nov: «que los cuadrados sean
// clicables y te salga un panel con el gasto»): una zona del escritorio encima de las 24 casillas de una fila, que no pinta
// nada y, al soltar el clic dentro, le dice al mod la fila y dónde, en columnas y con lo que mide la zona (ui.message, en
// register.tsx), para saber la hora. Como toque.tsx, corre en el escritorio, sin $: solo avisa
import type { ClientModule } from 'claude-code'

// Las zonas en las que bajó el botón: fuera de la función, que se vuelve a llamar con cada redibujo
const ABAJO = new Set<string>()

const Mapa: ClientModule<{ id: string }> = (props, surface) => {
  surface.onPointer(e => {
    const dentro = surface.columns === 0 || (e.x >= 0 && e.y >= 0 && e.x < surface.columns && e.y < surface.rows)
    const izquierdo = e.button !== 'right' && e.button !== 'middle'
    if (e.type === 'down') {
      if (dentro && izquierdo) ABAJO.add(props.id)
      else ABAJO.delete(props.id)
    } else if (e.type === 'up') {
      const valia = ABAJO.delete(props.id)
      if (valia && dentro && izquierdo) surface.post({ mapa: props.id, x: e.fine?.x ?? e.x + 0.5, columnas: surface.columns })
    }
  })
  // Desde el 1-dic, el clic deja el foco en esta zona: sus flechas recorren las casillas con la tarjeta abierta (las mueve
  // register.tsx, con el ui.message)
  surface.onKey(e => {
    if (e.key === 'left' || e.key === 'right' || e.key === 'up' || e.key === 'down') surface.post({ mapaTecla: e.key, fila: props.id })
  })
  const { Box } = surface.elements
  return <Box width="100%" height="100%" />
}

export default Mapa
