// La pestaña Todas, todas las sesiones (confirmada en la iteración 10): su ficha con tres filas (trabajan, esperan y
// bloqueadas); las sesiones en casillas, con el selector de estado (plegadas, cuatro por fila; desplegadas, dos, con la
// marca antes de los botones), el fondo de su color suave y fuerte al pulsarlas; el panel de la pulsada, aparte; el
// bloqueo, por fuera; y lo que necesita de ti (NT25), por grupos. Desde la 1.7.0, la sesión maestra va la primera y con la cara
// de Doc, y una sesión con su cierre comprobado dice «Lista» o cuántos fallos tiene
import type { RenderElement } from 'claude-code'

import type { Cierre, Ficha } from '../types'
import { loMirado } from './cierres'
import type { Acciones, Datos, El, Est } from './comun'
import {
  abiertoDe, bloqueTotales, cabecera, COLOR_ESTA, corto, desdeDe, esEsta, pulsable, dibujo, ESTADOS, estadoDe, ficha, figuraEn, hora, ico,
  delMes, desdeEl, marcaEn, mini, pct,
  plegar, plural, porFilaDe, rejilla, SUAVE, tamFigura, tarjeta, tiempoCorto, tiempoEstado, toque,
} from './comun'
import { CARA_DOC, fichaDe, marca, marcaFicha, pixelado, docDe } from './dibujos'
import type { CaraDoc } from './dibujos'
import { contada } from './graficas'
import { conRotulo, esDoc, esperaA, nombreCompleto, nombreDe, nombreTag, porPersonaje, restoDe } from './fichas'
import { pide, SKILLS } from './atajos'
import { boton, chip, grueso, mezcla, numero, separador, svgPulsable, T, unaVez } from './kit'

const ORDEN: Est[] = ['trabaja', 'espera', 'bloqueada', 'parada']

// Lo que pasa en una sesión, en una línea, con su icono: la pregunta, el paso, a quién espera o lo último que hizo
export function loQuePasa(f: Ficha): { icono: string; texto: string } {
  const est = estadoDe(f)
  if (est === 'espera') {
    return { icono: 'mensaje', texto: `Pregunta: «${f.toca[0] ?? ''}»${f.toca.length > 1 ? ` y ${f.toca.length - 1} más` : ''}` }
  }
  if (est === 'bloqueada' && f.espera) return { icono: 'alerta', texto: `Espera a ${nombreTag(f.espera.de)} por el ${nombreDe(f.espera.ruta)}` }
  if (est === 'trabaja') return { icono: 'rayo', texto: f.paso || 'Pensando…' }
  return f.hecho
    ? { icono: 'reloj', texto: `Lo último: «${f.hecho}»` }
    : { icono: 'reloj', texto: f.turno ? `Sin tarea desde las ${hora(f.turno)}` : 'Sin tarea todavía' }
}
// El aviso a la sesión que bloquea a otra
export const mensajeBloqueo = (f: Ficha) =>
  `D-137: ${nombreTag(f.tag)} (${f.rotulo}) está esperando a que acabes con ${nombreDe(f.espera?.ruta ?? '')}. Cuando lo sueltes, díselo.`

// El recuadro del Marty en el panel de la elegida
const CAJA_ELEGIDA = { w: 62, h: 72 }
// Lo que mide la columna de su derecha, medido en la app con sus dos letras (con la suya, mide algo más)
const anchoElegida = (cols: number) => Math.max(120, Math.floor(cols * 7.65 - 118))
// Los botones de delante de «N sesiones» (5-nov), como el enlace y el ojo de la ficha de Sesión: escriben en la caja
// la skill de cierre de la sesión y la de lo pendiente, que trae el mod (atajos.ts), con la frase entera, y no los mandan. Desde
// la 1.7.0, delante, el de Doc: escribe su skill, para acabar la frase con la idea; si ya hay uno abierto, lleva a su sesión
export const CIERRE = pide(SKILLS.cierre, 'cierra la sesión.')
export const PENDIENTES = pide(SKILLS.pendientes, '¿qué queda pendiente?')
export const LLAMA_DOC = `/${SKILLS.doc.nombre} `
function botonDoc(el: El, key: string, alto: number, alt: string, alPulsar: () => void): RenderElement {
  const w = alto + 4
  const s = `<rect x="0.5" y="0.5" width="${w - 1}" height="${alto - 1}" rx="7" fill="${T.boton}" stroke="${T.borde}"/>` +
    `<g transform="translate(${(w - 12) / 2} ${(alto - 10) / 2})">${CARA_DOC}</g>`
  return svgPulsable(el, key, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${alto}" viewBox="0 0 ${w} ${alto}">${s}</svg>`, w, alto, alt, alPulsar)
}
// El cierre que Doc ya ha mirado, de una sesión parada (si pregunta algo o vuelve a trabajar, manda eso)
const LISTA = T.ok
const CON_FALLOS = ESTADOS.bloqueada.hex
const cierreDe = (f: Ficha): Cierre | null => (estadoDe(f) === 'parada' && f.cierre && f.cierre.estado !== 'dejado' ? f.cierre : null)
const nFallos = (c: Cierre) => plural(c.fallos.length, 'fallo', 'fallos')
// Lo de su cierre, en el panel de la pulsada: lo mirado, o cada fallo en su línea; y si aún no lo ha mirado nadie, que espera
function bloqueCierre(el: El, f: Ficha, fondo: string, hex: string, hayDoc: boolean): RenderElement | null {
  const { Box, Text } = el
  const c = f.cierre
  if (!c || estadoDe(f) !== 'parada') return null
  const mirado = loMirado(c)
  const [icono, texto] = c.estado === 'dejado' ? ['reloj', hayDoc ? 'Ha dejado su cierre: Doc lo está mirando' : 'Ha dejado su cierre: lo mirará Doc cuando lo llames']
    : c.estado === 'bien' ? ['check', `Cierre comprobado${mirado ? `: ${mirado}, en su sitio` : ''}`] : ['alerta', `${nFallos(c)} en su cierre`]
  return (
    <Box key="cierre" flexDirection="column" gap="xs" borderStyle="round" borderColor={fondo} backgroundColor={fondo} paddingX="sm" paddingY="xs">
      <Box flexDirection="row" alignItems="center" gap="xs">
        {ico(el, icono as string, hex, 13)}
        <Box flexGrow={1} width={1} minWidth={0}><Text size="footnote" weight="bold" color={T.t1} wrap="wrap">{texto}</Text></Box>
        <Text size="caption" color={T.t3} tabular>{hora(c.cuando)}</Text>
      </Box>
      {c.fallos.map((x, i) => (
        <Box key={`fallo-${i}`} flexDirection="row" alignItems="flex-start" gap="xs">
          {ico(el, 'x', hex, 13)}
          <Box flexGrow={1} width={1} minWidth={0}><Text size="footnote" color={T.t2} wrap="wrap">{x}</Text></Box>
        </Box>
      ))}
    </Box>
  )
}

export function pestanaDoc(el: El, d: Datos, a: Acciones): RenderElement[] {
  const { Box, Text, Button, Select } = el
  const todas = [d.yo, ...d.otras].filter((f): f is Ficha => f !== null).sort(porPersonaje)
  const maestra = todas.find(esDoc)
  const cuenta = (e: Est) => todas.filter(f => estadoDe(f) === e).length
  const n = { trabaja: cuenta('trabaja'), espera: cuenta('espera'), bloqueada: cuenta('bloqueada'), parada: cuenta('parada') }
  const total = Math.max(1, todas.length)
  const titular: [string, string] = n.bloqueada
    ? [plural(n.bloqueada, 'bloqueada', 'bloqueadas'), ESTADOS.bloqueada.texto]
    : n.espera ? [plural(n.espera, 'espera', 'esperan'), ESTADOS.espera.texto]
      : n.trabaja ? [plural(n.trabaja, 'trabaja', 'trabajan'), ESTADOS.trabaja.texto] : ['todo parado', ESTADOS.parada.texto]

  // la cara de Doc: cabreado si hay algún bloqueo, de lado si alguna espera, con la petaca si todas están paradas y,
  // si no, el de siempre y el de la pistola, alternando cada medio minuto
  const cara: CaraDoc = n.bloqueada ? 'bloqueo' : n.espera ? 'espera' : todas.length && !n.trabaja ? 'paradas'
    : Math.floor(d.ahora / 30000) % 2 ? 'normal2' : 'normal'
  // Desplegada (28-oct), el bloque de 3 × 3 de Marty y, desde el 3-nov, de todas las sesiones de este mes, del día 1 a
  // hoy, también las cerradas y las borradas (historico.ts; lo de todos los meses, con /historico): sumado lo que se
  // suma; el rato más largo y el que más gastó, el de la que más; y los archivos, los que han tocado entre todas
  const abiertoF = abiertoDe(d, 'fichaDoc')
  // El periodo, con tres botones a la derecha de su línea: la semana de la cuota, desde que se renovó (con
  // su hora) hasta ahora; el mes, del día 1 a hoy, como estaba; o todo
  const periodo = d.ui.periodo === 'semana' || d.ui.periodo === 'todo' ? d.ui.periodo : 'mes'
  const his = periodo === 'semana' ? d.historicoSemana ?? null : periodo === 'todo' ? d.historicoTodo ?? null : d.historico
  const rango = !his ? 'Sin datos todavía'
    : periodo === 'semana' ? desdeEl(his.desde, true) : periodo === 'todo' ? desdeEl(his.desde) : delMes(d.ahora)
  const periodos: [string, string][] = [['semana', 'Semanal'], ['mes', 'Mensual'], ['todo', 'Histórico']]
  const cabeza = ficha(el, {
    key: 'ficha',
    dibujo: figuraEn(el, docDe(cara), 'Doc'),
    titulo: { quien: 'Doc', estado: titular[0], color: titular[1] },
    plegable: { clave: 'fichaDoc', abierto: abiertoF, a },
    // delante de «N sesiones»: Doc, el cierre de la sesión y lo pendiente
    antesNombre: (
      <Box key="ficha-antes" flexDirection="row" alignItems="center" gap="xs" flexShrink={0}>
        {botonDoc(el, 'doc-doc', 18, maestra ? 'Ir a Doc' : 'Llamar a Doc', () => (maestra ? a.abreSesion(maestra) : a.escribe(LLAMA_DOC, d.surface)))}
        {boton(el, 'doc-cierre', { icono: 'check', alto: 18 }, () => a.escribe(CIERRE, d.surface))}
        {boton(el, 'doc-pendientes', { icono: 'lista', alto: 18 }, () => a.escribe(PENDIENTES, d.surface))}
      </Box>
    ),
    nombre: plural(todas.length, 'sesión', 'sesiones'),
    cols: d.cols,
    abajo: abiertoF ? (
      <Box key="historico" flexDirection="column" gap="xs">
        <Box key="periodo" flexDirection="row" alignItems="center" gap="xs">
          <Box flexGrow={1} minWidth={0}>
            <Text size="caption" color={T.t3} wrap="truncate-end">{his ? `${rango} · ${plural(his.n, 'sesión', 'sesiones')}` : rango}</Text>
          </Box>
          {periodos.map(([k, texto]) =>
            boton(el, `per-${k}`, { texto, tipo: periodo === k ? 'borde' : 'suave', alto: 20 }, () => a.ui('periodo', k)))}
        </Box>
        {bloqueTotales(el, 'todas', his ?? {}, { etiqueta: 'Archivos', valor: his ? String(Math.round(his.archivos)) : '—', color: T.naranja })}
      </Box>
    ) : undefined,
    filas: [
      { etiqueta: 'Trabajan', valor: String(n.trabaja), ...contada(n.trabaja, total, ESTADOS.trabaja.hex) },
      { etiqueta: 'Esperan', valor: String(n.espera), ...contada(n.espera, total, ESTADOS.espera.hex) },
      { etiqueta: 'Bloqueadas', valor: String(n.bloqueada), ...contada(n.bloqueada, total, ESTADOS.bloqueada.hex) },
    ],
  })

  // Las sesiones, en casillas: el selector de estado arriba y, al pulsar una, su panel aparte
  const filtro = ORDEN.includes(d.ui.filtro as Est) && n[d.ui.filtro as Est] ? (d.ui.filtro as Est) : null
  const vistas = filtro ? todas.filter(f => estadoDe(f) === filtro) : todas
  const abiertoS = d.ui.abiertos.sesiones === true
  const opciones = [{ value: 'todas', label: `Todas · ${todas.length}` },
    ...ORDEN.filter(e => n[e]).map(e => ({ value: e, label: `${ESTADOS[e].plural} · ${n[e]}` }))]
  // la maestra se llama Doc; y una con su cierre comprobado va de verde o de rojo, y dice «Lista» o cuántos fallos
  const nombreEn = (f: Ficha, n: number) => (esDoc(f) ? 'Doc' : corto(f.rotulo, n))
  const colorDe = (f: Ficha) => {
    const cie = cierreDe(f)
    return cie ? { ...ESTADOS.parada, hex: cie.estado === 'bien' ? LISTA : CON_FALLOS, nombre: cie.estado === 'bien' ? 'Lista' : 'Con fallos' } : ESTADOS[estadoDe(f)]
  }
  const casilla = (f: Ficha) => {
    const est = estadoDe(f)
    const c = colorDe(f)
    const cie = cierreDe(f)
    const sel = d.ui.elegida === f.id
    const llama = est === 'espera' || est === 'bloqueada'
    // el fondo, del color de su estado: un 20 % sobre el oscuro, y un 40 % la pulsada (26-oct)
    const fondo = mezcla(c.hex, sel ? 0.4 : 0.2, T.marco)
    const pulsa = unaVez(`cas-${f.id}`, () => a.ui('elegida', sel ? null : f.id))
    // el Marty lleva a su sesión; el nombre o el tiempo abren o cierran su panel (26-oct)
    const aSesion = unaVez(`ses-${f.id}`, () => a.abreSesion(f))
    if (!abiertoS) {
      return (
        grueso(el, `cs-${f.id}`, c.hex, fondo, { flexGrow: 1, width: 1, minWidth: 0 }, { paddingX: 'xs', paddingY: 'xs' }, [
          <Box key="in" flexDirection="row" alignItems="center" gap="xs" flexGrow={1} minWidth={0}>
          <Box flexShrink={0} position="relative">
            {pulsable(el, `mo-${f.id}`, mini(el, f.tag, 32), 32, aSesion)}
            {toque(el, `mo-${f.id}`, aSesion)}
          </Box>
          {/* debajo del nombre, el tiempo en su estado, en su color: la palabra no cabe, y la dice el fondo (26-oct) */}
          <Box flexDirection="column" flexGrow={1} minWidth={0} position="relative">
            <Text weight="bold" color={esEsta(d, f.id) ? COLOR_ESTA : T.t1} wrap="truncate-end">{nombreEn(f, 8)}</Text>
            <Text size="caption" weight="bold" color={c.hex} wrap="truncate-end">
              {!cie ? tiempoCorto(d.ahora - desdeDe(f)) : cie.estado === 'bien' ? 'Lista' : nFallos(cie)}
            </Text>
            {toque(el, `sel-${f.id}`, pulsa)}
          </Box>
        </Box>,
        ])
      )
    }
    // Como en RF3: el Marty en su marco, a la izquierda y a toda la altura; arriba, el nombre y, a la derecha, la marca y
    // sus dos botones de icono; debajo, el estado con su tiempo en una pastilla redonda a lo ancho. Se pulsa todo menos
    // los botones
    return (
      grueso(el, `cg-${f.id}`, c.hex, fondo, { flexGrow: 1, width: 1, minWidth: 0 }, { paddingX: 'sm', paddingY: 'sm' }, [
        <Box key="in" flexDirection="row" gap="sm" flexGrow={1} minWidth={0}>
        <Box flexDirection="column" alignItems="center" justifyContent="center" paddingX="xs" flexShrink={0} position="relative">
          {pulsable(el, `mo-${f.id}`, mini(el, f.tag, 32), 32, aSesion)}
          {toque(el, `mo-${f.id}`, aSesion)}
        </Box>
        <Box flexDirection="column" flexGrow={1} minWidth={0} gap="xs">
          <Box flexDirection="row" alignItems="center" gap="xs">
            <Box flexDirection="column" flexGrow={1} minWidth={0} position="relative">
              <Text weight="bold" color={esEsta(d, f.id) ? COLOR_ESTA : T.t1} wrap="truncate-end">{nombreEn(f, 10)}</Text>
              {toque(el, `sel-${f.id}`, pulsa)}
            </Box>
            {llama ? dibujo(el, marca(est === 'espera' ? 'exclama' : 'x', c.hex), 22, 22, c.nombre) : null}
            {boton(el, `ses-${f.id}`, { icono: 'ojo', tipo: 'ib', alto: 22 }, () => a.abreSesion(f))}
            {boton(el, `cop-${f.id}`, { icono: 'copiar', tipo: 'ib', alto: 22 }, (ev?: any) => a.copia(nombreCompleto(f), ev?.surface))}
          </Box>
          <Box flexDirection="row" alignItems="center" borderStyle="round" borderColor={mezcla(c.hex, 0.16, fondo)}
            backgroundColor={mezcla(c.hex, 0.16, fondo)} paddingX="sm" position="relative">
            <Text size="caption" weight="bold" color={c.hex} wrap="truncate-end">
              {`${cie?.estado === 'mal' ? nFallos(cie) : c.nombre} · ${tiempoEstado(est, d.ahora - desdeDe(f))}`}
            </Text>
            {toque(el, `sel2-${f.id}`, pulsa)}
          </Box>
        </Box>
      </Box>,
      ])
    )
  }
  const sesiones = tarjeta(el, 'sesiones', [
    cabecera(el, {
      key: 'ses-cab', icono: 'usuarios', titulo: 'Sesiones', cuenta: todas.length,
      derecha: opciones.length > 2 ? (
        <Select key="filtro" options={opciones} value={filtro ?? 'todas'} onSelect={(v: string) => a.ui('filtro', v)} />
      ) : null,
      plegable: { clave: 'sesiones', abierto: abiertoS, a },
    }),
    vistas.length
      ? rejilla(el, 'ses-rejilla', vistas.map(casilla), porFilaDe(d.cols, abiertoS))
      : <Text key="ses-nada" size="footnote" color="inactive">Ninguna en ese estado.</Text>,
  ])

  // El panel de la pulsada: su Marty con el estado y el tiempo, el rótulo pixelado, el nombre con el gasto, la carpeta
  // en un recuadro, lo que pasa y sus botones
  const elegida = todas.find(f => f.id === d.ui.elegida)
  let panel: RenderElement | null = null
  if (elegida) {
    const f = elegida
    const est = estadoDe(f)
    const c = colorDe(f)
    const cie = cierreDe(f)
    // el rótulo, entero si cabe; si no, sin «ELEGIDO» y, si ni así, solo el personaje. Y el gasto, a su derecha solo si cabe: con
    // un nombre largo se salía del panel, y va en la línea de abajo (1.7.0)
    const sitio = anchoElegida(d.cols)
    const suyo = conRotulo(f, corto(f.rotulo, 10))
    const pix = [`ELEGIDO · ${suyo}`, suyo, nombreTag(f.tag)]
      .map(t => pixelado(t, c.hex)).find((p, i) => i === 2 || p.w <= sitio) as { svg: string; w: number; h: number }
    const gasto = typeof f.gasto !== 'number' ? null : (
      <Box key="gasto" flexDirection="row" alignItems="center" gap="xs" flexShrink={0}>
        {ico(el, 'indicador', T.t3, 13)}
        <Text size="caption" weight="bold" color={T.t1}>{pct(f.gasto)}</Text>
      </Box>
    )
    const gastoArriba = pix.w + 70 <= sitio
    // su Marty, lo más grande que quepa en su recuadro, y la marca del estado encima, en la esquina (26-oct)
    const figEl = fichaDe(f.tag, est)
    const pasa = loQuePasa(f)
    const dueno = f.espera ? todas.find(x => esperaA(f.espera, x)) : undefined
    // en una parada, «Sesión» para ir a ver qué hacía y cerrarla a mano si hace falta (26-oct: no proponer «Cerrar»)
    const conSesion = est === 'espera' || (est === 'bloqueada' && !!dueno)
    const principal: RenderElement[] = est === 'espera'
      ? [boton(el, 'el-contestar', { texto: 'Contestar', icono: 'mensaje', tipo: 'pri' }, () => { a.ui('tocaSel', f.id); a.ui('tocaPaso', 0); a.ui('pestana', 'pajaro') })]
      : est === 'bloqueada' && dueno
        ? [boton(el, 'el-avisar', { texto: `Avisar a ${nombreTag(dueno.tag)}`, icono: 'enviar', tipo: 'pri' }, () => a.avisa(dueno, mensajeBloqueo(f)))]
        // un cierre con fallos: la lista, a su sesión, para que lo arregle
        : cie?.estado === 'mal'
          ? [boton(el, 'el-pasar', { texto: 'Pasárselo', icono: 'enviar', tipo: 'pri' }, () => a.pasaCierre(f)),
            boton(el, 'el-sesion1', { texto: 'Sesión', icono: 'ojo' }, () => a.abreSesion(f))]
          : [boton(el, 'el-sesion1', { texto: 'Sesión', icono: 'ojo', tipo: 'pri' }, () => a.abreSesion(f))]
    // el fondo del panel, opaco, y el de sus recuadros, un poco más claro y sin borde que se vea
    const panelFondo = mezcla(c.hex, 0.12, T.tarjeta)
    const caja = mezcla('#ffffff', 0.05, mezcla(c.hex, 0.16, T.tarjeta))
    const rama = f.repo ? (f.repo.rama ? `${f.repo.rama}${f.repo.sinCommit ? ` · ${f.repo.sinCommit} sin commit` : ''}` : 'sin git') : ''
    panel = (
      grueso(el, 'elegida', c.hex, panelFondo, {}, { paddingX: 'sm', paddingY: 'sm' }, [
        <Box key="in" flexDirection="row" gap="md" flexGrow={1} minWidth={0}>
        <Box flexDirection="column" alignItems="center" justifyContent="center" borderStyle="round" borderColor={T.marco}
          backgroundColor={T.marco} paddingX="xs" paddingY="xs" minWidth={11} gap="xs" position="relative">
          {est === 'espera'
            ? pulsable(el, 'el-ir', figuraEn(el, figEl, nombreTag(f.tag), true, CAJA_ELEGIDA), tamFigura(figEl, CAJA_ELEGIDA).w,
              () => { a.ui('tocaSel', f.id); a.ui('tocaPaso', 0); a.ui('pestana', 'pajaro') })
            : figuraEn(el, figEl, nombreTag(f.tag), true, CAJA_ELEGIDA)}
          {figEl.propia ? null : marcaEn(el, 'el-marca', marcaFicha(est), c.nombre, est === 'parada')}
          <Text size="footnote" weight="bold" color={c.hex}>{c.nombre}</Text>
          <Text size="caption" color={T.t3} tabular>{tiempoEstado(est, d.ahora - desdeDe(f))}</Text>
        </Box>
        <Box flexDirection="column" flexGrow={1} minWidth={0} gap="xs">
          {/* arriba, el gasto de la semana, que tienen todas, y debajo los pasos, que una parada no tiene: así no queda un
              hueco en la esquina (it-12) */}
          <Box flexDirection="row" alignItems="center" gap="xs">
            {dibujo(el, pix.svg, pix.w, pix.h, `Elegido: ${conRotulo(f)}`)}
            <Box flexGrow={1} />
            {gastoArriba ? gasto : null}
          </Box>
          <Box flexDirection="row" alignItems="center" gap="xs">
            <Box flexGrow={1} minWidth={0}><Text weight="bold" color={T.t1} wrap="truncate-end">{restoDe(f) || f.rotulo}</Text></Box>
            {gastoArriba ? null : gasto}
            {f.pasosN ? (
              <Box flexShrink={0}><Text size="caption" color={T.t3}>Pasos <Text weight="bold" color={T.t1}>{`${f.pasosN[0]}/${f.pasosN[1]}`}</Text></Text></Box>
            ) : null}
          </Box>
          {f.repo ? (
            <Box flexDirection="row" alignItems="center" gap="xs" borderStyle="round" borderColor={caja} backgroundColor={caja} paddingX="sm">
              {ico(el, 'carpeta', T.t3, 13)}
              <Text size="footnote" weight="bold" color={T.t1}>{f.repo.carpeta}</Text>
              <Text size="caption" mono color={T.t3} wrap="truncate-end">{` · ${rama}`}</Text>
            </Box>
          ) : null}
          <Box flexDirection="row" alignItems="center" gap="xs" borderStyle="round" borderColor={caja} backgroundColor={caja} paddingX="sm">
            {ico(el, pasa.icono, c.hex, 13)}
            <Box flexGrow={1} minWidth={0}><Text size="footnote" color={T.t2} wrap="truncate-end">{pasa.texto}</Text></Box>
          </Box>
          {bloqueCierre(el, f, caja, c.hex, !!maestra)}
          {/* en un panel estrecho, los botones bajan a otra línea en vez de salirse (9-nov) */}
          <Box flexDirection="row" gap="xs" flexWrap="wrap">
            {principal}
            {!conSesion ? null : boton(el, 'el-sesion', { texto: 'Sesión', icono: 'ojo' }, () => a.abreSesion(f))}
            {boton(el, 'el-copiar', { texto: 'Copiar', icono: 'copiar' },
              (ev?: any) => a.copia(`${nombreCompleto(f)} · ${c.nombre}: ${cie?.estado === 'mal' ? cie.fallos.join('; ') : pasa.texto}`, ev?.surface))}
          </Box>
        </Box>
      </Box>,
      ])
    )
  }

  // El bloqueo, por fuera: quién espera a quién, por qué archivo y desde hace cuánto
  const bloqueos = todas.filter(f => f.espera).map(f => {
    const dueno = todas.find(x => esperaA(f.espera, x))
    const clave = `bloqueo-${f.id}`
    const abierto = d.ui.abiertos[clave] === true
    const rojo = ESTADOS.bloqueada
    return (
      grueso(el, clave, rojo.hex, mezcla(rojo.hex, 0.1, T.tarjeta), {}, { paddingX: 'sm', paddingY: 'xs' }, [
        <Box key="in" flexDirection="column" gap="xs" flexGrow={1} minWidth={0}>
        <Box flexDirection="row" alignItems="center" gap="xs">
          {/* quién espera a quién, en lo que quepa (en un panel estrecho, en dos líneas), y el tiempo y el botón, siempre a
              la derecha (9-nov: se salían) */}
          <Box flexDirection="row" alignItems="center" gap="xs" flexWrap="wrap" flexGrow={1} flexShrink={1} minWidth={0}>
            {chip(el, `${clave}-chip`, 'Bloqueo', T.tinta, { punto: false, fondo: rojo.hex })}
            {mini(el, f.tag, 16)}
            <Text size="footnote" weight="bold">{nombreTag(f.tag)}</Text>
            <Text size="footnote" color="inactive">espera</Text>
            {mini(el, f.espera?.de, 16)}
            <Text size="footnote" weight="bold">{nombreTag(f.espera?.de)}</Text>
            <Box flexGrow={1} minWidth={0}><Text size="caption" color="inactive" wrap="truncate-end">{` · ${nombreDe(f.espera?.ruta ?? '')}`}</Text></Box>
          </Box>
          <Text size="footnote" weight="bold" color={rojo.texto} tabular>{tiempoEstado('bloqueada', d.ahora - desdeDe(f))}</Text>
          {plegar(el, clave, abierto, a)}
        </Box>
        {abierto ? (
          <Box key={`${clave}-mas`} flexDirection="column" gap="xs">
            <Text size="footnote" wrap="wrap">
              {`${nombreTag(f.tag)} (${f.rotulo}) quiere escribir en ${nombreDe(f.espera?.ruta ?? '')}, que ${nombreTag(f.espera?.de)}${dueno ? ` (${dueno.rotulo})` : ''} está tocando en su turno. El freno lo para hasta que lo suelte.`}
            </Text>
            <Box flexDirection="row" gap="xs" flexWrap="wrap">
              {dueno ? boton(el, `${clave}-avisar`, { texto: `Avisar a ${nombreTag(dueno.tag)}`, icono: 'enviar', tipo: 'pri' }, () => a.avisa(dueno, mensajeBloqueo(f))) : null}
              {boton(el, `${clave}-sesion`, { texto: 'Sesión', icono: 'ojo' }, () => a.abreSesion(f))}
            </Box>
          </Box>
        ) : null}
      </Box>,
      ])
    )
  })

  // Lo que necesita de ti (NT25): las bloqueadas, las que esperan tu respuesta, las de un cierre ya comprobado (con fallos o para
  // cerrar) y las paradas, numeradas, cada grupo con su línea y su cuenta. Plegado, todas menos las paradas; en ellas, «Sesión»,
  // para ver qué hacía y cerrarla a mano si hace falta (26-oct)
  const abiertoN = d.ui.abiertos.necesita === true
  const conCierre = (estado: Cierre['estado']) => todas.filter(f => cierreDe(f)?.estado === estado)
  const grupos: [Est | 'mal' | 'bien', string, string, Ficha[]][] = [
    ['bloqueada', 'Bloqueadas', ESTADOS.bloqueada.hex, todas.filter(f => estadoDe(f) === 'bloqueada')],
    ['espera', 'Esperan', ESTADOS.espera.hex, todas.filter(f => estadoDe(f) === 'espera').sort((x, y) => x.turno - y.turno)],
    ['mal', 'Cierre con fallos', CON_FALLOS, conCierre('mal')],
    ['bien', 'Para cerrar', LISTA, conCierre('bien')],
    ['parada', 'Paradas', ESTADOS.parada.hex, todas.filter(f => estadoDe(f) === 'parada' && f.id !== d.yo?.id && !esDoc(f) && !cierreDe(f))],
  ]
  let num = 0
  const tarjetita = mezcla('#ffffff', 0.035, T.tarjeta)
  const filasNecesita: RenderElement[] = []
  for (const [est, titulo, hex, lista] of grupos) {
    if (!lista.length) continue
    const ver = abiertoN || est !== 'parada'
    if (!ver) {
      num += lista.length
      continue
    }
    filasNecesita.push(
      <Box key={`nt-${est}`} flexDirection="row" alignItems="center" gap="sm">
        <Box flexShrink={0}><Text size="footnote" weight="bold" color={hex}>{titulo}</Text></Box>
        <Box flexGrow={1} minWidth={0}>{separador(el, `nt-l-${est}`)}</Box>
        <Text size="footnote" weight="bold" color={hex}>{String(lista.length)}</Text>
      </Box>,
    )
    for (const f of lista) {
      num += 1
      const t = tiempoEstado(estadoDe(f), d.ahora - desdeDe(f))
      const dueno = f.espera ? todas.find(x => esperaA(f.espera, x)) : undefined
      const cie = f.cierre
      const [cita, debajo, accion] = est === 'bloqueada'
        ? [`«Necesito el ${nombreDe(f.espera?.ruta ?? '')} de ${nombreTag(f.espera?.de)}»`, `${f.rotulo} · ${nombreDe(f.espera?.ruta ?? '')} · ${t}`,
          dueno ? boton(el, `nt-b-${f.id}`, { texto: 'Avisar', tipo: 'pri' }, () => a.avisa(dueno, mensajeBloqueo(f))) : null]
        : est === 'espera'
          ? [f.toca.length === 1 ? `«${corto(f.toca[0] ?? '', 60)}»` : `«Tengo ${f.toca.length} preguntas para ti»`, `${f.rotulo} · Espera · ${t}`,
            boton(el, `nt-b-${f.id}`, { texto: 'Te toca' },
              () => { a.ui('tocaSel', f.id); a.ui('tocaPaso', 0); a.ui('pestana', 'pajaro') })]
          : est === 'mal' && cie
            ? ['«No me cierres todavía»', `${f.rotulo} · ${nFallos(cie)} en su cierre, ${hora(cie.cuando)}`,
              boton(el, `nt-b-${f.id}`, { texto: 'Ver' }, () => a.ui('elegida', f.id))]
            : est === 'bien' && cie
              ? ['«Ya puedes cerrarme»', `${f.rotulo} · comprobada, ${hora(cie.cuando)}`,
                f.id === d.yo?.id ? null : boton(el, `nt-b-${f.id}`, { texto: 'Sesión' }, () => a.abreSesion(f))]
              : ['«No tengo nada que hacer»', `${f.rotulo} · ${f.turno ? `desde las ${hora(f.turno)} · ` : ''}${t}`,
                boton(el, `nt-b-${f.id}`, { texto: 'Sesión' }, () => a.abreSesion(f))]
      filasNecesita.push(
        <Box key={`nt-${f.id}`} flexDirection="row" alignItems="center" gap="sm">
          {numero(el, `nt-n-${f.id}`, num, hex)}
          {mini(el, f.tag, 32)}
          <Box flexDirection="column" flexGrow={1} minWidth={0} borderStyle="round" borderColor={tarjetita} backgroundColor={tarjetita}
            paddingX="sm" paddingY="xs">
            <Text size="footnote" weight="bold" color={T.t1} wrap="truncate-end">{cita}</Text>
            <Text size="caption" color={T.t3} wrap="truncate-end">{debajo}</Text>
          </Box>
          {accion}
        </Box>,
      )
    }
  }
  const necesita = !num ? null : tarjeta(el, 'necesita', [
    cabecera(el, { key: 'nt-cab', icono: 'campana', titulo: 'Lo que necesita de ti',
      derecha: <Text key="nt-n" size="caption" color={T.t3}>{String(num)}</Text>, plegable: { clave: 'necesita', abierto: abiertoN, a } }),
    ...(filasNecesita.length ? filasNecesita
      : [<Text key="nt-nada" size="caption" color={T.t3}>Nada urgente: las paradas, al desplegar.</Text>]),
  ])

  return [cabeza, sesiones, ...(panel ? [panel] : []), ...bloqueos, ...(necesita ? [necesita] : [])]
}
