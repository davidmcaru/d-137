// Lo que se ve encima de la pregunta del resumen: cómo queda cada aspecto, para elegir mirando. Una imagen por respuesta y, al
// pulsarla, el informe entero, con todas sus historias y sus hojas; se elige debajo, como en cualquier pregunta. Las imágenes son de
// muestra y van con el mod, en recursos/resumen/muestras: muestras.json dice cuáles son y lo que miden
import type { RenderElement } from 'claude-code'

import { plural } from './comun'

// Una respuesta: su nombre, lo que se dice de ella, la muestra que le toca y cómo se dice verla entera
export type Carta = { nombre: string; dice: string; muestra: string; ver?: string }
type Foto = [archivo: string, ancho: number, alto: number]
type Muestra = { carta: Foto; historias?: Foto[]; nHistorias?: number; hojas?: Foto[]; nHojas?: number }
// (filas: cómo se reparten las imágenes; pie: de dónde salen sus datos; entera: la muestra que se ve entera, o ninguna; pulsada: la que
// se ha pulsado para verla entera, o null si es «Volver»; y con ella se cumple `espera`)
type Pregunta = {
  texto: string; filas: Carta[][]; pie: string; muestras: Record<string, Muestra>; entera: string | null
  pulsada?: string | null; cumple: () => void; espera: Promise<void>
}

const DIR = 'recursos/resumen/muestras'
// La que está abierta, y sus imágenes ya leídas. Por ella se distingue de las que hace Claude, que se quedan como están
let abierta: Pregunta | null = null
const leidas = new Map<string, string>()
export const preguntando = () => abierta !== null

// Hace la pregunta y devuelve lo que se conteste. La app dibuja lo de encima una sola vez, y no lo cambia mientras la pregunta sigue
// abierta: al pulsar una imagen se retira y se repite, ya con esa entera. Si faltan las imágenes, pregunta igual, sin ellas
export async function preguntaCon($: any, texto: string, header: string, filas: Carta[][], pie: string): Promise<string> {
  let muestras: Record<string, Muestra> = {}
  try {
    muestras = JSON.parse(String(await $.fs.read(`${$.plugin.root}/${DIR}/muestras.json`)))
  } catch {
    // sin imágenes
  }
  let entera: string | null = null
  try {
    for (;;) {
      let cumple = () => {}
      const espera = new Promise<void>(r => { cumple = r })
      const p: Pregunta = { texto, filas, pie, muestras, entera, cumple, espera }
      abierta = p
      const dice: string = await $.ui.ask(texto, { header, options: filas.flat().map(c => c.nombre) })
      if (p.pulsada === undefined) return dice
      entera = p.pulsada
    }
  } finally {
    abierta = null
    leidas.clear()
  }
}

// En la llamada que hace la pregunta: se contesta en su tarjeta o, si se pulsa una imagen, aquí, y la app retira la tarjeta
export async function contesta(e: any, next: any): Promise<any> {
  const p = abierta
  if (!p || e.questions?.[0]?.question !== p.texto) return next(e)
  const sigue = next(e)
  // (la tarjeta retirada acaba en error, que ya no es de nadie)
  sigue.catch(() => undefined)
  return Promise.race([sigue, p.espera.then(() => ({ result: { questions: e.questions, answers: { [p.texto]: p.pulsada ?? '' } } }))])
}

// La imagen va dentro de un dibujo, y no suelta: así se ajusta al ancho del chat, y se ve también en el móvil y en VS Code
async function dibujo($: any, [archivo, w, h]: Foto): Promise<string> {
  const b = leidas.get(archivo) ?? ((await $.fs.read(`${$.plugin.root}/${DIR}/${archivo}`, { as: 'bytes' })) as { base64: string }).base64
  if (abierta) leidas.set(archivo, b)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
    `<image href="data:image/webp;base64,${b}" width="${w}" height="${h}"/></svg>`
}

// Lo que se dibuja con la pregunta
export async function encimaDe($: any, e: any, next: any): Promise<RenderElement> {
  const p = abierta
  const q = e.props?.questions?.[0]
  if (!p || q?.question !== p.texto) return next(e)
  const cartas = p.filas.flat()
  // un botón con un dibujo dentro solo lo pinta la app de escritorio: en las demás, las imágenes van sin pulsar y una debajo de otra
  const pulsa = e.surface === 'desktop'
  const vista = pulsa ? cartas.find(c => c.muestra === p.entera) : undefined
  // (con una entera encima, sin lo que se dice de cada respuesta, que ya se ha leído y ocupa)
  const options = vista ? q.options : q.options.map((o: any) => ({ ...o, description: cartas.find(c => c.nombre === o.label)?.dice ?? o.description }))
  const nodo: RenderElement = await next({ ...e, props: { ...e.props, questions: [{ ...q, options }] } })
  // la terminal no pinta dibujos: ahí queda lo que se dice de cada respuesta
  if (e.surface === 'terminal' || !cartas.every(c => p.muestras[c.muestra])) return nodo
  const { Box, Button, Svg, Text } = $.ui.resolve(e)
  const ve = (muestra: string | null) => () => {
    p.pulsada = muestra
    p.cumple()
  }
  if (vista) {
    const { historias = [], hojas = [], nHistorias, nHojas } = p.muestras[vista.muestra] as Muestra
    const filas = [...historias.map((f, i) => [f, `Historias, fila ${i + 1}`] as const), ...hojas.map((f, i) => [f, `Documento, fila ${i + 1}`] as const)]
    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" gap={1} alignItems="center">
          <Button key="muestra-volver" onPress={ve(null)}>‹ Volver</Button>
          <Text bold>{vista.nombre}</Text>
          {nHistorias && nHojas ? <Text dimColor>{`${plural(nHistorias, 'historia', 'historias')} y ${plural(nHojas, 'hoja', 'hojas')} A4`}</Text> : null}
        </Box>
        {await Promise.all(filas.map(async ([f, alt]) => <Svg source={await dibujo($, f)} alt={alt} />))}
        <Box flexDirection="row" gap={1} alignItems="center">
          <Button key="muestra-volver-abajo" onPress={ve(null)}>‹ Volver</Button>
          <Text dimColor>{p.pie}</Text>
        </Box>
        {nodo}
      </Box>
    )
  }
  const carta = async (c: Carta, _i: number, fila: Carta[]) => {
    const ver = c.ver ?? 'Verlo entero'
    // (al lado del nombre, y debajo de la imagen si son más de dos, que no caben)
    const dentro = (
      <Box flexDirection="column">
        <Box flexDirection="row" gap={1}>
          <Text bold>{c.nombre}</Text>
          {pulsa && fila.length < 3 ? <Text color="suggestion">{ver}</Text> : null}
        </Box>
        <Svg source={await dibujo($, (p.muestras[c.muestra] as Muestra).carta)} alt={`Cómo queda: ${c.nombre}`} />
        {pulsa && fila.length > 2 ? <Text color="suggestion">{ver}</Text> : null}
      </Box>
    )
    if (!pulsa) return dentro
    return <Button key={`muestra-${c.muestra}`} plain label={`${c.nombre}: ${ver}`} onPress={ve(c.muestra)}>{dentro}</Button>
  }
  const filas = await Promise.all(p.filas.map(f => Promise.all(f.map(carta))))
  return (
    <Box flexDirection="column" gap={1}>
      {filas.map(f => (pulsa ? <Box flexDirection="row" gap={1} alignItems="flex-end">{f}</Box> : <Box flexDirection="column" gap={1}>{f}</Box>))}
      <Text dimColor>{p.pie}</Text>
      {nodo}
    </Box>
  )
}
