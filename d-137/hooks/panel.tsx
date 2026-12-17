// El panel D-137 (rediseño de las iteraciones 1 a 10, Diseno-Panel; la barra de encima del mensaje es otro mod). Arriba, las cinco
// pestañas, botones de verdad que cambian un estado: Sesión (esta sesión), Todas (todas), Decisión (lo que te toca),
// Activo (lo que sigue en marcha) y Cuota (la cuota y el día), con lo que te toca y lo que corre en su insignia.
import type { RenderElement } from 'claude-code'

import type { Pestana } from '../types'
import type { Acciones, Datos, El } from './comun'
import { cabeza, cabezaDe, PISTOLA, quieto } from './dibujos'
import { pestana } from './kit'
import { pestanaGenio } from './genio'
import { pestanaMarty } from './marty'
import { olvidaCampo, pestanaPajaro } from './pajaro'
import { pestanaPortales } from './portales'
import { pestanaDoc } from './doc'

const PESTANAS: { id: Pestana; nombre: string }[] = [
  { id: 'marty', nombre: 'Sesión' },
  { id: 'doc', nombre: 'Todas' },
  { id: 'pajaro', nombre: 'Decisión' },
  { id: 'genio', nombre: 'Activo' },
  { id: 'portales', nombre: 'Cuota' },
]

export function panel(el: El, d: Datos, a: Acciones, cambiados: string[]): RenderElement {
  const { Box, Text } = el
  // Sin números en las pestañas (26-oct: «no quiero ver ahí un número»); cada una, con el dibujo de su ficha
  // delante, como en TF1
  // y la cabeza de cada uno, la de su dibujo de ficha nuevo (26-oct: «como la de Doc»); la de Marty, la del
  // personaje de esta sesión, Verano si es Verano (28-oct)
  const dibujos: Record<Pestana, string | { svg: string; w: number; h: number }> = {
    marty: cabezaDe(d.yo?.tag),
    doc: cabeza('doc:normal', 24),
    pajaro: cabeza('pajaro', 16),
    genio: cabeza('genio', 16, { hasta: 22 }),
    portales: quieto(PISTOLA, 'pistola'),
  }
  const pestanas = (
    <Box key="pestanas" flexDirection="row" gap="xs" flexWrap="wrap">
      {PESTANAS.map(p => pestana(el, `tab-${p.id}`, p.nombre, d.ui.pestana === p.id, dibujos[p.id], () => a.ui('pestana', p.id)))}
    </Box>
  )
  if (d.ui.pestana !== 'pajaro') olvidaCampo()
  const cuerpo = d.ui.pestana === 'doc' ? pestanaDoc(el, d, a)
    : d.ui.pestana === 'pajaro' ? pestanaPajaro(el, d, a)
      : d.ui.pestana === 'genio' ? pestanaGenio(el, d, a)
        : d.ui.pestana === 'portales' ? pestanaPortales(el, d, a)
          : pestanaMarty(el, d, a, cambiados)

  return (
    <Box flexDirection="column" gap="sm">
      {pestanas}
      {cuerpo}
      {d.aviso ? <Text key="aviso" size="caption" color="inactive" wrap="wrap">{d.aviso}</Text> : null}
    </Box>
  )
}
