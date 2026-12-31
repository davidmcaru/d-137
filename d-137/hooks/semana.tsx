// «La semana, día a día» de la pestaña Cuota, al desplegar su ficha, en cuatro vistas que pasa el botón de su esquina (17-dic): de pie y
// tumbada, con tu media
// de cada día y sus botones, y la semana entera desde que se renovó, en una sola barra o en una línea. Las cuatro miden lo mismo
// de alto y llevan la leyenda en el mismo sitio, para que al pasarlas el botón no se mueva de debajo del ratón
import type { RenderElement } from 'claude-code'

import type { Cuota } from '../types'
import { nombreDia, semanaDiaADia, tocaHasta } from './calculos'
import type { Cuotas, DiaSemana } from './calculos'
import type { Acciones, Datos, El } from './comun'
import { AMARILLO, CIAN, dibujo, dibujoAncho, ico, VERDE } from './comun'
import { diaDe } from './fichas'
import { aLoAncho, marcaDe, por, rect, texto } from './graficas'
import { anchoFiltros, anchoTexto, filtro, mezcla, separador, T } from './kit'

export type VistaSemana = 'vertical' | 'horizontal' | 'tramos' | 'linea'
const VISTAS: VistaSemana[] = ['vertical', 'horizontal', 'tramos', 'linea']
export const vistaDe = (v: unknown): VistaSemana => VISTAS.find(x => x === v) ?? 'vertical'
export const siguienteVista = (v: unknown): VistaSemana => VISTAS[(VISTAS.indexOf(vistaDe(v)) + 1) % VISTAS.length] ?? 'vertical'

const ALTO = 134
const YA = '#8b8b86'
const TOCA = mezcla(VERDE, 0.28, T.tarjeta)
const n1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',')

// Lo de un día: lo gastado (gris; hoy, cian) o, si aún no ha llegado, lo que toca (verde); de uno apartado, nada
const cuanto = (d: DiaSemana) => d.valor ?? d.toca
const relleno = (d: DiaSemana) => (d.valor === null ? TOCA : d.hoy ? CIAN : YA)
const tinta = (d: DiaSemana) => (d.valor === null ? VERDE : d.hoy ? CIAN : T.t1)
const nombre = (d: DiaSemana, x: string, y: number, tam: number) => texto(x, y, d.nombre, tam, d.hoy ? T.t1 : T.t3, { negrita: d.hoy, ancla: 'middle' })
const mayor = (dias: DiaSemana[]) => Math.max(1, ...dias.map(d => Math.max(cuanto(d) ?? 0, d.media ?? 0)))
// los siete días, desde el de la renovación
const enOrden = (dias: DiaSemana[]) => [...dias].sort((a, b) => a.dia.localeCompare(b.dia))

// De pie, de lunes a domingo: las cifras, en su línea de arriba; la media, su raya, con su cifra encima si está el ojo; a trazos,
// donde se renueva
export function vertical(dias: DiaSemana[], cifrasMedia = false): string {
  const base = 112
  const max = mayor(dias)
  const y = (v: number) => base - (v / max) * (base - 36)
  return aLoAncho(ALTO, dias.map((d, i) => {
    const cx = por((i + 0.5) / dias.length)
    const v = cuanto(d)
    const yd = v === null ? base : Math.min(y(v), base - 4)
    let s = ''
    if (d.renueva && i > 0) for (let yy = 4; yy < base; yy += 7) s += rect(por(i / dias.length), yy, 1, 4, 0, T.t3)
    if (v !== null) s += rect(cx, yd, 26, base - yd, Math.min(6, (base - yd) / 2), relleno(d), -13) + texto(cx, 14, n1(v), 11.5, tinta(d), { negrita: true, ancla: 'middle' })
    s += nombre(d, cx, base + 17, 11.5)
    if (d.media === null) return s
    const ym = y(d.media)
    s += rect(cx, ym - 1, 36, 2, 1, AMARILLO, -18)
    if (!cifrasMedia) return s
    // (con fondo si ahí está la barra)
    if (yd < ym - 3) s += rect(cx, ym - 15, 28, 12.5, 3, '#232321', -14)
    return s + texto(cx, ym - 5, n1(d.media), 10, AMARILLO, { negrita: true, ancla: 'middle' })
  }).join(''))
}

// Tumbada, una fila por día, como «Por sesión»
function horizontal(el: El, dias: DiaSemana[], cifrasMedia: boolean): RenderElement {
  const { Box, Text } = el
  const max = mayor(dias)
  const alto = ALTO / dias.length
  return (
    <Box key="sem-filas" flexDirection="column">
      {dias.map((d, i) => {
        const v = cuanto(d)
        const barra = rect(0, 5.5, '100%', 8, 4, T.pista) + (v === null ? '' : (v > 0 ? rect(0, 5.5, 8, 8, 4, relleno(d)) : '') + rect(0, 5.5, por(v / max), 8, 4, relleno(d))) +
          (d.media === null ? '' : rect(por(Math.min(0.995, d.media / max)), 2.5, 2, 14, 1, AMARILLO, -1))
        return (
          <Box key={`sem-${d.nombre}`} flexDirection="row" alignItems="center" gap="xs" position="relative">
            <Box width={4} flexShrink={0}><Text size="caption" weight={d.hoy ? 'bold' : undefined} color={d.hoy ? T.t1 : T.t3}>{d.nombre}</Text></Box>
            <Box flexGrow={1} minWidth={0}>{dibujoAncho(el, aLoAncho(alto, barra), alto, `${d.nombre}: ${v === null ? 'sin datos' : `${n1(v)} %`}`)}</Box>
            {cifrasMedia ? (
              <Box width={4} flexShrink={0} flexDirection="row" justifyContent="flex-end"><Text size="caption" color={AMARILLO} tabular>{d.media === null ? '' : n1(d.media)}</Text></Box>
            ) : null}
            <Box width={6} flexShrink={0} flexDirection="row" justifyContent="flex-end"><Text size="caption" weight="bold" color={tinta(d)} tabular>{v === null ? '—' : `${n1(v)} %`}</Text></Box>
            {d.renueva && i > 0 ? (
              <Box position="absolute" top={0} left={0} right={0}>
                {dibujoAncho(el, aLoAncho(1, Array.from({ length: 200 }, (_, k) => rect(k * 8, 0, 4, 1, 0, T.t3)).join('')), 1, 'se renueva')}
              </Box>
            ) : null}
          </Box>
        )
      })}
    </Box>
  )
}

// Qué letreros de una fila se ponen sin que se pisen: el de hoy, siempre, y los demás, si caben, de más tramo a menos. `en`, dónde va el
// centro de cada uno, y `w`, lo que mide, en px
type Letrero = { en: number; w: number; tramo: number; hoy: boolean }
function caben(l: Letrero[]): boolean[] {
  const puestos: Letrero[] = []
  for (const x of [...l].sort((a, b) => Number(b.hoy) - Number(a.hoy) || b.tramo - a.tramo)) {
    if (x.hoy || (x.tramo > 0 && puestos.every(p => Math.abs(p.en - x.en) >= (p.w + x.w) / 2 + 1))) puestos.push(x)
  }
  return l.map(x => puestos.includes(x))
}

// La semana entera en una barra, un tramo por día hasta el 100 %, con la marca de por dónde va. `ancho`, el que tendrá, más o menos
export function tramos(dias: DiaSemana[], va: number, ancho: number): string {
  const orden = enOrden(dias)
  const total = Math.max(100, orden.reduce((s, d) => s + (cuanto(d) ?? 0), 0))
  const y = 50
  const al = 26
  let x = 0
  const trozos = orden.map(d => {
    const w = (cuanto(d) ?? 0) / total
    x += w
    return { d, w, x: x - w, en: (x - w / 2) * ancho, cx: por(x - w / 2) }
  })
  const letreros = (w: (d: DiaSemana) => number) => caben(trozos.map(k => ({ en: k.en, w: w(k.d), tramo: k.w, hoy: k.d.hoy })))
  const conCifra = letreros(d => anchoTexto(n1(cuanto(d) ?? 0), 11.5, true))
  const conNombre = letreros(d => anchoTexto(d.nombre, 11.5))
  return aLoAncho(ALTO, rect(0, y, '100%', al, 6, T.pista) + trozos.map((k, i) =>
    (k.w > 0 ? rect(por(k.x), y, por(k.w), al, i === 0 || i === trozos.length - 1 ? 6 : 2, relleno(k.d)) : '') +
    // (la raya fina entre un día y el siguiente)
    (k.x > 0 && k.w > 0 ? rect(por(k.x), y, 1, al, 0, T.tarjeta, -0.5) : '') +
    (conCifra[i] ? texto(k.cx, y - 10, n1(cuanto(k.d) ?? 0), 11.5, tinta(k.d), { negrita: true, ancla: 'middle' }) : '') +
    (conNombre[i] ? nombre(k.d, k.cx, y + al + 18, 11.5) : '')).join('') + marcaDe(va, y - 5, al + 10))
}

// Lo gastado, hora a hora desde la renovación; lo justo para llegar al 100 % (la recta) y cómo seguiría a tu ritmo. Los puntos, por
// dónde va el tiempo (de 0 a 1) y el %
export type Punto = [number, number]
const EJE = 102
const Y0 = 8
export function linea(dias: DiaSemana[], gastado: Punto[], sigue: Punto[]): string {
  const [va, usado] = gastado[gastado.length - 1] ?? [0, 0]
  const alto = (p: number) => Y0 + (1 - Math.min(100, p) / 100) * EJE
  const traza = (l: Punto[], color: string, grueso: number, trazos = '') =>
    `<polyline points="${l.map(([t, p]) => `${(Math.min(1, t) * 100).toFixed(2)},${(100 - Math.min(100, p)).toFixed(2)}`).join(' ')}" fill="none" stroke="${color}" ` +
    `stroke-width="${grueso}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"${trazos ? ` stroke-dasharray="${trazos}"` : ''}/>`
  let s = [0, 50, 100].map(p => rect(0, alto(p), '100%', 1, 0, T.sep)).join('')
  s += `<svg y="${Y0}" width="100%" height="${EJE}" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible">` +
    traza([[0, 0], [1, 100]], mezcla(VERDE, 0.6, T.tarjeta), 1.6, '2 5') + (sigue.length ? traza([[va, usado], ...sigue], AMARILLO, 2, '5 5') : '') +
    `${traza(gastado, CIAN, 2.5)}</svg>`
  s += `<circle cx="${por(Math.min(0.985, va))}" cy="${alto(usado).toFixed(1)}" r="4" fill="${CIAN}"/>`
  // su cifra, al lado que tenga sitio
  const der = va < 0.85
  s += texto(por(va), alto(usado) + (usado > 12 ? 14 : -7), `${Math.round(usado)} %`, 12, CIAN, { negrita: true, ancla: der ? 'start' : 'end', dx: der ? 9 : -9 })
  return aLoAncho(ALTO, s + enOrden(dias).map((d, i) => nombre(d, por((i + 0.5) / 7), ALTO - 5, 11.5)).join(''))
}
const eje = () => `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="${ALTO}" viewBox="0 0 22 ${ALTO}">` +
  `${[0, 50, 100].map(p => texto(20, Y0 + (1 - p / 100) * EJE + 4, String(p), 10, T.t3, { ancla: 'end' })).join('')}</svg>`
// Los puntos de lo gastado, de lo apuntado cada hora, llevado a lo que dice la cuota (lo de antes de instalar el mod no está)
export function gastadoHora(horas: Record<string, number[]>, usado: number, inicio: number, fin: number, ahora: number): Punto[] {
  const trozos: Punto[] = []
  let suma = 0
  for (let t = inicio; t < ahora; t += 3600000) {
    suma += horas[diaDe(t)]?.[new Date(t).getHours()] ?? 0
    trozos.push([(Math.min(ahora, t + 3600000) - inicio) / (fin - inicio), suma])
  }
  const va = (ahora - inicio) / (fin - inicio)
  return suma > 0 ? [[0, 0], ...trozos.map(([t, p]): Punto => [t, (p / suma) * usado])] : [[0, 0], [va, usado]]
}
// Y cómo seguiría: lo que sueles gastar en cada hora que falta (tocaHasta), hasta la renovación o hasta el 100 %, con su día
export function aTuRitmo(suele: Record<string, number>, usado: number, inicio: number, fin: number): { puntos: Punto[]; acaba: number; dia?: string } {
  const puntos: Punto[] = []
  let p = usado
  for (const [clave, v] of Object.entries(suele)) {
    const [dia, h] = clave.split('|') as [string, string]
    p += v
    puntos.push([(new Date(`${dia}T00:00:00`).setHours(Number(h) + 1) - inicio) / (fin - inicio), Math.min(100, p)])
    if (p >= 100) return { puntos, acaba: 100, dia }
  }
  return { puntos, acaba: p }
}

// Las muestras de la leyenda
const MUESTRAS = {
  raya: rect(0, 4, 14, 2, 1, AMARILLO),
  marca: rect(6, 0, 2, 10, 1, AMARILLO),
  toca: rect(0, 1, 14, 8, 4, mezcla(VERDE, 0.4, T.tarjeta)),
  va: rect(6, 0, 2, 10, 1, '#ffffff'),
  gastado: rect(0, 4, 14, 2.5, 1, CIAN),
  ritmo: rect(0, 4, 5, 2, 1, AMARILLO) + rect(9, 4, 5, 2, 1, AMARILLO),
  justo: [0, 6, 12].map(x => rect(x, 4, 2, 2, 1, VERDE)).join(''),
}
// De qué es la media, con sus tres botones: el histórico (todas las semanas que hay), el año (52) o el mes (4), por defecto. El ojo, a
// la derecha del todo, enseña u oculta sus cifras; por defecto, ocultas
const MEDIAS: [string, string, number, string][] = [
  ['historico', 'Histórico', Infinity, 'tu media histórica'], ['ano', 'Año', 52, 'tu media del año'], ['mes', 'Mes', 4, 'tu media del mes'],
]
// La que está elegida; la usa también la barra de «Hoy» (1.8.0)
export const mediaElegida = (v?: string) => MEDIAS.find(m => m[0] === (v || 'mes')) ?? (MEDIAS[2] as [string, string, number, string])

export function semanaAbierta(el: El, d: Datos, a: Acciones, cuota: Cuota, c: Cuotas): RenderElement {
  const { Box, Text } = el
  const vista = vistaDe(d.ui.semanaVista)
  const media = mediaElegida(d.ui.semanaMedia)
  const cifras = d.ui.semanaCifras === true
  const conMedia = vista === 'vertical' || vista === 'horizontal'
  const hueco = anchoFiltros([...MEDIAS.map(m => ({ texto: m[1] })), { icono: 'ojo' }])
  const dias = semanaDiaADia(d.global, cuota, d.ahora, media[2])
  const usado = c.semana ?? 0
  const ritmo = vista === 'linea' ? aTuRitmo(tocaHasta(d.global, usado, d.ahora, c.fin).suele, usado, c.inicio, c.fin) : null
  const toca = dias.find(x => x.toca !== null)?.toca
  const leyenda: [keyof typeof MUESTRAS, string][] = [
    ...(conMedia ? [[vista === 'vertical' ? 'raya' : 'marca', media[3]]] : vista === 'tramos' ? [['va', 'por dónde va la semana']] : [['gastado', 'lo gastado']]) as [keyof typeof MUESTRAS, string][],
    ...(ritmo ? [
      ['ritmo', ritmo.dia ? `a tu ritmo, al 100 % el ${nombreDia(ritmo.dia)}` : `a tu ritmo, ${Math.round(ritmo.acaba)} %`], ['justo', 'lo justo'],
    ] : typeof toca === 'number' ? [['toca', `lo que toca: ${n1(toca)} % al día`]] : []) as [keyof typeof MUESTRAS, string][],
  ]
  return (
    <Box key="semana" flexDirection="column" gap="sm">
      {separador(el, 'sem-l1')}
      <Box flexDirection="row" alignItems="center" gap="xs" flexWrap="wrap">
        {ico(el, 'grafica', T.t3, 13)}
        <Text size="caption" weight="semibold" color={T.t3}>La semana, día a día</Text>
        <Box flexGrow={1} />
        {/* (sin la media, el hueco de sus botones, para que el gráfico no suba) */}
        {conMedia ? (
          <Box key="sem-medias" flexDirection="row" gap="xs">
            {MEDIAS.map(([k, t]) => filtro(el, `sem-${k}`, { texto: t, activo: media[0] === k, color: media[0] === k ? T.acento : undefined }, () => a.ui('semanaMedia', k)))}
            {filtro(el, 'sem-ojo', { icono: 'ojo', activo: cifras, color: cifras ? T.acento : undefined }, () => a.ui('semanaCifras', !cifras))}
          </Box>
        ) : dibujo(el, `<svg xmlns="http://www.w3.org/2000/svg" width="${hueco}" height="26"/>`, hueco, 26, 'hueco')}
      </Box>
      {vista === 'horizontal' ? horizontal(el, dias, cifras) : vista === 'linea' ? (
        <Box key="sem-linea" flexDirection="row" gap="xs">
          {dibujo(el, eje(), 22, ALTO, 'de 0 a 100 %')}
          <Box flexGrow={1} minWidth={0}>
            {dibujoAncho(el, linea(dias, gastadoHora(d.global.horas, usado, c.inicio, c.fin, d.ahora), ritmo?.puntos ?? []), ALTO, 'Lo gastado en la semana')}
          </Box>
        </Box>
      ) : dibujoAncho(el, vista === 'tramos' ? tramos(dias, c.vaSemana, d.cols * 7.5 - 20) : vertical(dias, cifras), ALTO, 'La semana, día a día')}
      {separador(el, 'sem-l2')}
      <Box key="sem-pie" flexDirection="row" alignItems="center" gap="sm">
        <Box key="sem-ley" flexDirection="row" flexWrap="wrap" columnGap="md" rowGap="xs" flexGrow={1} flexShrink={1} minWidth={0}>
          {leyenda.map(([m, t]) => (
            <Box key={`sem-ley-${m}`} flexDirection="row" alignItems="center" gap="xs">
              {dibujo(el, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 10">${MUESTRAS[m]}</svg>`, 14, 10, t)}
              <Text size="caption" color={T.t3}>{t}</Text>
            </Box>
          ))}
        </Box>
        {filtro(el, 'sem-vista', { icono: 'rotar', activo: false }, () => a.ui('semanaVista', 'siguiente'))}
      </Box>
    </Box>
  )
}
