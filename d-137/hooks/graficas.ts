// Las gráficas del panel, en SVG: la barra de los pasos del turno y su cascada (MP10, elegida en la iteración 2), las
// barras de las fichas y el mapa de las horas de «Cuota» (la semana día a día, en semana.tsx). Van sin ancho fijo cuando ocupan toda la tarjeta: el panel las
// pinta al ancho que haya (hasta el suyo) y con su proporción
import { mezcla, T } from './kit'

const PISTA = 'rgba(128,128,128,0.22)'
const TEXTO = '#8b8b86'
const LETRA = 'Inter, Segoe UI, system-ui, sans-serif'
const n1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',')

export type Tramo = { desde: number; hasta: number; color: string; vivo?: boolean }

// La barra conjunta de los pasos (MP10 plegada): un tramo por paso, de largo lo que tardó, y un poco de pista al final
// mientras trabaja
export function barraPasos(tramos: Tramo[], ancho: number, sigue: boolean): string {
  const h = 8
  const total = tramos.reduce((s, t) => s + Math.max(1, t.hasta - t.desde), 0)
  const util = sigue ? ancho * 0.94 : ancho
  let x = 0
  let s = `<rect width="${ancho}" height="${h}" rx="3" fill="${PISTA}"/>`
  for (const t of tramos) {
    const w = total ? (Math.max(1, t.hasta - t.desde) / total) * util : 0
    if (w >= 1) s += `<rect x="${x.toFixed(1)}" width="${Math.max(1, w - 2).toFixed(1)}" height="${h}" rx="3" fill="${t.color}"/>`
    x += w
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${h}" viewBox="0 0 ${ancho} ${h}">${s}</svg>`
}

// Las rayas en diagonal de un tramo vivo (las de las maquetas: 3 px de color y 3 px más oscuro, a 135°), cada una ya
// recortada a lo ancho del tramo
function rayas(xi: number, xf: number, h: number, color: string): string {
  const paso = 8.49
  const ancho = 4.24
  const corta = (pts: [number, number][], borde: number, dentro: (x: number) => boolean) => {
    const out: [number, number][] = []
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length] as [number, number]
      if (dentro(p[0])) out.push(p)
      if (dentro(p[0]) !== dentro(q[0])) out.push([borde, p[1] + ((borde - p[0]) * (q[1] - p[1])) / (q[0] - p[0])])
    })
    return out
  }
  let s = ''
  for (let c = xi - ancho; c < xf + h; c += paso) {
    let pts: [number, number][] = [[c, 0], [c + ancho, 0], [c + ancho - h, h], [c - h, h]]
    pts = corta(pts, xi, x => x >= xi)
    pts = corta(pts, xf, x => x <= xf)
    if (pts.length >= 3) s += `<polygon points="${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}" fill="${color}"/>`
  }
  return s
}

// Un paso de la cascada (MP10 desplegada): su tramo en la línea de tiempo del turno, sobre la pista oscura y redondo de
// punta a punta; el que sigue, a rayas en diagonal
export function tramoCascada(desde: number, hasta: number, t0: number, t1: number, color: string, vivo: boolean, ancho = 130): string {
  const h = 12
  const r = h / 2
  const span = Math.max(1, t1 - t0)
  const x = Math.max(0, Math.min(ancho - h, ((desde - t0) / span) * ancho))
  const w = Math.max(h, Math.min(ancho - x, ((hasta - desde) / span) * ancho))
  let s = `<rect width="${ancho}" height="${h}" rx="${r}" fill="${T.marco}"/>`
  if (/^#[0-9a-f]{6}$/i.test(color)) {
    s += `<rect x="${x.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="${r}" fill="${vivo ? mezcla(color, 0.7, '#000000') : color}"/>`
    if (vivo) s += rayas(x + r * 0.6, x + w - r * 0.6, h, color)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${h}">${s}</svg>`
}

// Las piezas de un dibujo que llena su hueco, mida lo que mida, sin deformarse: sin viewBox ni ancho propio, con lo de lado en % y lo
// demás en px (17-dic: las columnas del panel miden distinto con cada letra de la app, y la cuenta de antes se quedaba corta o se
// pasaba). Se pinta con dibujoAncho (comun.tsx)
export const aLoAncho = (alto: number, s: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${alto}">${s}</svg>`
export const por = (v: number) => `${(Math.min(1, Math.max(0, v)) * 100).toFixed(2)}%`
const px = (v: number | string) => (typeof v === 'number' ? String(Math.round(v * 10) / 10) : v)
const mueve = (dx?: number) => (dx ? ` transform="translate(${px(dx)} 0)"` : '')
export const rect = (x: number | string, y: number, w: number | string, al: number, r: number, color: string, dx?: number) =>
  `<rect x="${px(x)}" y="${px(y)}" width="${px(w)}" height="${px(al)}" rx="${px(r)}" fill="${color}"${mueve(dx)}/>`
export const texto = (x: number | string, y: number, t: string, tam: number, color: string, o: { negrita?: boolean; ancla?: 'start' | 'middle' | 'end'; dx?: number } = {}) =>
  `<text x="${px(x)}" y="${px(y)}" font-size="${tam}" font-weight="${o.negrita ? 700 : 500}" fill="${color}" text-anchor="${o.ancla ?? 'start'}" ` +
  `font-family="${LETRA}"${mueve(o.dx)}>${t}</text>`
// La marca blanca de por dónde va el tiempo (de 0 a 1), en milésimas: así no cambia el dibujo en cada redibujo, uno por segundo
export const marcaDe = (va: number, y: number, al: number) =>
  rect(por(Math.round(Math.min(0.994, Math.max(0.006, va)) * 1000) / 1000), y, 2, al, 1, '#ffffff', -1)
const llena = (frac: number, y: number, al: number, color: string) =>
  (frac > 0 ? rect(0, y, al, al, al / 2, color) + rect(0, y, por(frac), al, al / 2, color) : '')

// Las barras de las fichas (17-dic; antes, de cuadritos). La de una cuota: lo gastado y, si se sabe, por dónde va el tiempo; si lo
// lleno pasa la marca, vas por delante
export type Barra = { barra: string; alto: number }
export const lineal = (frac: number, color: string, va?: number): Barra =>
  ({ barra: aLoAncho(18, rect(0, 5, '100%', 8, 4, T.pista) + llena(frac, 5, 8, color) + (va === undefined ? '' : marcaDe(va, 2, 14))), alto: 18 })
// La de «Hoy», en Cuota: lo de hoy en ámbar y, con una raya azul, lo que sueles gastar un día como hoy (1.8.0), la misma
// raya de la tarjeta de «Cuándo lo usas», con un borde del color de la tarjeta, para que se vea encima de lo lleno y de lo vacío. La barra entera es lo que toca al día (la semana entre siete) o,
// si algo la pasa, lo más: si lo lleno pasa la raya, has gastado más de lo que sueles
export const AZUL_SUELE = '#a8e6ff'
export const conSuele = (hoy: number, suele: number | null): Barra => {
  const de = Math.max(100 / 7, hoy, suele ?? 0)
  const v = por(Math.min(0.994, Math.max(0.006, (suele ?? 0) / de)))
  return {
    barra: aLoAncho(18, rect(0, 5, '100%', 8, 4, T.pista) + llena(hoy / de, 5, 8, '#e2b93b') +
      (suele === null ? '' : rect(v, 1, 4, 16, 1.5, T.tarjeta, -2) + rect(v, 2, 2, 14, 1, AZUL_SUELE, -1))),
    alto: 18,
  }
}
// La de Todas, Decisión y Activo: una sola con todo lo que hay, un trozo por cada cosa y de su color (1.8.0). Hasta entonces, una fila por cosa, partida hasta el total: con 7 de 13 esperando, los huecos parecían un tope, y con 22 decisiones,
// en un panel estrecho, eran rayas que no se leían. `ancho`, lo que mide más o menos: con él, cada trozo va partido en lo que cuenta (una
// sesión, un agente), mientras cada parte mida 7 px; sin él, los trozos van lisos
export const conjunta = (trozos: { n: number; color: string }[], ancho = 0): Barra => {
  const van = trozos.filter(t => t.n > 0)
  const total = Math.max(1, van.reduce((s, t) => s + t.n, 0))
  const [y, al, r] = [4, 10, 5]
  const corte = (x: number) => rect(por(x), y, 2, al, 0, T.tarjeta, -1)
  let desde = 0
  let s = ''
  let cortes = ''
  van.forEach((t, i) => {
    const w = t.n / total
    const primero = i === 0
    const ultimo = i === van.length - 1
    // redonda solo por las dos puntas de la barra entera
    s += rect(por(desde), y, por(w), al, primero || ultimo ? r : 0, t.color)
    if (primero && !ultimo) s += rect(por(w), y, r, al, 0, t.color, -r)
    if (!primero && ultimo) s += rect(por(desde), y, r, al, 0, t.color)
    if (ancho / total >= 7) for (let k = 1; k < t.n; k += 1) cortes += corte(desde + k / total)
    desde += w
    if (!ultimo) cortes += corte(desde)
  })
  return { barra: aLoAncho(18, s + cortes), alto: 18 }
}
// La de la semana en Cuota: partida en sus siete días, con lo de hoy en ámbar al final de lo gastado. Los nombres, si caben
// (`ancho`, lo que mide más o menos); si no, sus iniciales
const INICIAL: Record<string, string> = { mié: 'X' }
export const porDias = (o: { usado: number; hoy: number; va: number; dias: { nombre: string; hoy: boolean }[]; ancho: number }): Barra => {
  const n = o.dias.length
  let s = rect(0, 5, '100%', 8, 4, T.pista) + llena(o.usado / 100, 5, 8, '#e2b93b') + llena(Math.max(0, o.usado - o.hoy) / 100, 5, 8, '#9fe3ff')
  for (let i = 1; i < n; i += 1) s += rect(por(i / n), 5, 1, 8, 0, T.tarjeta, -0.5)
  // (tan estrecha que se pisarían, sin ellos)
  const corto = o.ancho / n < 22
  if (o.ancho / n >= 11) o.dias.forEach((d, i) => {
    s += texto(por((i + 0.5) / n), 26, corto ? INICIAL[d.nombre] ?? (d.nombre[0] ?? '').toUpperCase() : d.nombre, 10, d.hoy ? T.t1 : T.t3, { negrita: d.hoy, ancla: 'middle' })
  })
  return { barra: aLoAncho(30, s + marcaDe(o.va, 2, 14)), alto: 30 }
}

// Cuándo lo usas: una fila por grupo de días (o por día) y una casilla entera por hora, con lo que diga su fila (la media
// o lo de ese día). Desde el 28-nov («no me indica muy bien el mapa de calor que uso
// cada día»): en color, de un gris oscuro sin nada al cian, con una escala fija en % de la semana por hora (antes,
// cuatro grises relativos a la hora que más, y un pico, aunque fuera falso, apagaba todo lo demás); cada fila, en su caja,
// con sus 24 casillas en un dibujo, que se pulsan (portales.tsx), y lo de ese día al final, en su texto
export const ESCALA_HORAS = [0.25, 0.75, 1.5, 3]
// De oscuro, lo poco, a claro, lo mucho; lo de menos, casi del gris de las casillas vacías (1-dic)
export const COLORES_HORAS = ['#3a3a37', '#33464f', '#2c5a70', '#2f86ab', '#4fb1d8', '#a8e6ff']
export const colorHora = (v: number) => COLORES_HORAS[v <= 0 ? 0 : 1 + ESCALA_HORAS.filter(u => v > u).length] ?? '#3a3a37'
export const ALTO_HORAS = 14
// Lo que te toca en una hora (1-dic), en verde y sin borde, como los azules: de oscuro, casi del gris, lo poco, a claro, lo
// mucho; cada casilla, por su parte de lo que más te toca (`max`), para que se distingan aunque todas sean parecidas (con la
// escala de los azules, casi todas salían del mismo tono, y su borde claro tapaba el relleno)
export const COLORES_TOCA = ['#2c3a30', '#344a3b', '#2f6a45', '#3a9a5c', '#5cc77f', '#a6ecbd']
export const colorToca = (v: number, max = 0) =>
  COLORES_TOCA[v <= 0 ? 0 : max > 0 ? 1 + [0.2, 0.4, 0.6, 0.8].filter(u => v / max > u).length : 1 + ESCALA_HORAS.filter(u => v > u).length] ??
    '#2c3a30'
// Las 24 casillas de una fila, de `celda` px cada una: la de ahora, con su borde blanco; la pulsada, con el cian; un día que
// aún no ha llegado, solo los bordes. Desde el 1-dic: el color, el de un día (`dias`: cuántos suma la fila); lo que te toca,
// en verde (`toca`, por su parte de `maxToca`); donde se renueva la cuota, una raya a trazos antes de esa hora (`renueva`);
// y su alto (`alto`), que crece con las casillas en un panel ancho. La de ahora y la pulsada, con un hueco entre su borde y
// su color, para que el borde se vea también en las claras
export function filaHorasSvg(valores: number[] | null, celda: number, o: { ahora?: number; sel?: number; dias?: number;
  toca?: (number | null)[]; renueva?: number; maxToca?: number; alto?: number } = {}): string {
  const al = o.alto ?? ALTO_HORAS
  const n = Math.max(1, o.dias ?? 1)
  let s = ''
  for (let h = 0; h < 24; h += 1) {
    const x = h * celda
    const t = o.toca?.[h]
    const d = h === o.sel || h === o.ahora ? 2.5 : 1
    s += typeof t === 'number'
      ? `<rect x="${x + d}" y="${d}" width="${celda - 2 * d}" height="${al - 2 * d}" rx="2" fill="${colorToca(t, o.maxToca)}"/>`
      : valores
        ? `<rect x="${x + d}" y="${d}" width="${celda - 2 * d}" height="${al - 2 * d}" rx="2" fill="${colorHora((valores[h] ?? 0) / n)}"/>`
        : `<rect x="${x + 1.5}" y="1.5" width="${celda - 3}" height="${al - 3}" rx="2" fill="none" stroke="#3a3a37"/>`
    if (h === o.sel) s += `<rect x="${x + 0.75}" y="0.75" width="${celda - 1.5}" height="${al - 1.5}" rx="2.5" fill="none" stroke="#bdf0ff" stroke-width="1.5"/>`
    else if (h === o.ahora) s += `<rect x="${x + 0.75}" y="0.75" width="${celda - 1.5}" height="${al - 1.5}" rx="2.5" fill="none" stroke="#f5f4ef" stroke-width="1.2"/>`
  }
  if (typeof o.renueva === 'number') {
    const xr = (o.renueva * celda - 0.75).toFixed(1)
    for (let yy = 0; yy < al; yy += 4) s += `<rect x="${xr}" y="${yy}" width="1.5" height="2.5" fill="#e8e6e3"/>`
  }
  const w = 24 * celda
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${al}" viewBox="0 0 ${w} ${al}">${s}</svg>`
}
// Las horas, debajo de las casillas (00, 03… 21)
export function ejeHorasSvg(celda: number): string {
  let s = ''
  for (let h = 0; h < 24; h += 3) {
    s += `<text x="${h * celda + 1}" y="10" font-size="10" fill="${TEXTO}" font-family="Consolas, monospace">${String(h).padStart(2, '0')}</text>`
  }
  const w = 24 * celda
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="13" viewBox="0 0 ${w} 13">${s}</svg>`
}
// La escala, pequeña: de menos a más, cada color en su cuadrito (sin cifras: lo de cada hora, al pulsarla)
export function escalaHorasSvg(): string {
  const s = COLORES_HORAS.map((c, i) => `<rect x="${i * 13}" y="1" width="10" height="10" rx="2" fill="${c}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${6 * 13 - 3}" height="12" viewBox="0 0 ${6 * 13 - 3} 12">${s}</svg>`
}

// La tarjeta de una casilla pulsada («una tarjeta que sale y se quita al clicar fuera, con las
// cosas más visuales, sin texto fuera»): lo de esa hora y lo del día entero, cada uno con sus barras (la semana, el mes,
// el año y, desde el 1-dic, el histórico), a escala de la más larga; el modo que se ve, en blanco. `ancho`, lo que mide
// por dentro
export type Tres = { historico: number | null; ano: number | null; mes: number | null; semana: number | null }
const MODOS: ['semana' | 'mes' | 'ano' | 'historico', string][] = [['semana', 'Semana'], ['mes', 'Mes'], ['ano', 'Año'], ['historico', 'Histórico']]
const COLOR_MODO: Record<string, string> = { semana: '#a8e6ff', mes: '#4fb1d8', ano: '#2f86ab', historico: '#26607c' }
const txt = (x: number, y: number, t: string, o: { tam?: number; color?: string; peso?: number; ancla?: string } = {}) =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.tam ?? 11}" font-weight="${o.peso ?? 400}" fill="${o.color ?? '#c3c1b8'}" ` +
  `text-anchor="${o.ancla ?? 'start'}" font-family="${LETRA}">${t}</text>`
// Desde el 1-dic: `queDia`, lo del segundo grupo («El día entero», o, plegado, «De lunes a viernes» y «Sábado y domingo»); y en
// una hora que aún no ha llegado, con «Semana», lo que te toca, en verde y en la fila de la semana de «Esta hora», que si no
// iría vacía (1-dic; antes, en una línea encima, con lo que sueles gastar a esa hora), y lo que
// sueles, una raya azul en esa barra, en su misma escala: si te toca menos de lo que sueles, el verde no llega a la raya
// (1-dic)
export function barrasCasillaSvg(hora: Tres, dia: Tres, modo: string, ancho: number,
  o: { queDia?: string; toca?: number; suele?: number } = {}): { svg: string; w: number; h: number } {
  const W = Math.max(180, Math.round(ancho))
  const izq = 60
  const der = 44
  const largo = W - izq - der
  const VERDE = '#57c27a'
  let s = ''
  const grupo = (y: number, que: string, t: Tres, toca?: number, suele?: number) => {
    s += txt(0, y + 10, que, { tam: 11, peso: 700, color: '#f5f4ef' })
    const verde = (m: string) => m === 'semana' && typeof toca === 'number'
    const valor = (m: keyof Tres) => (verde(m) ? (toca as number) : t[m])
    const raya = typeof toca === 'number' && typeof suele === 'number' ? suele : null
    const max = Math.max(0.01, raya ?? 0, ...MODOS.map(([m]) => valor(m) ?? 0))
    MODOS.forEach(([m, nombre], i) => {
      const yy = y + 16 + i * 15
      const val = valor(m)
      const v = verde(m)
      s += txt(0, yy + 9, v ? 'Te toca' : nombre, { tam: 10.5, color: v ? VERDE : m === modo ? '#f5f4ef' : '#8e8c85', peso: m === modo ? 600 : 400 })
      s += `<rect x="${izq}" y="${yy + 1}" width="${largo}" height="9" rx="4.5" fill="#3a3a37"/>`
      if (val) s += `<rect x="${izq}" y="${yy + 1}" width="${Math.max(9, (largo * val) / max).toFixed(1)}" height="9" rx="4.5" fill="${v ? VERDE : COLOR_MODO[m]}"/>`
      if (v && raya !== null) {
        // la raya, con un borde del color de la tarjeta, para que se vea encima del verde y de la barra vacía
        const xr = Math.min(izq + largo - 1, Math.max(izq + 1, izq + (largo * raya) / max))
        s += `<rect x="${(xr - 2).toFixed(1)}" y="${yy - 2}" width="4" height="15" rx="1.5" fill="${T.tarjeta}"/>` +
          `<rect x="${(xr - 1).toFixed(1)}" y="${yy - 1}" width="2" height="13" rx="1" fill="${AZUL_SUELE}"/>`
      }
      s += txt(W, yy + 9.5, val === null ? '—' : `${n1(val)} %`, { tam: 11, peso: 700, color: v ? VERDE : '#f5f4ef', ancla: 'end' })
    })
  }
  const paso = 16 + MODOS.length * 15 + 5
  grupo(0, 'Esta hora', hora, o.toca, o.suele)
  grupo(paso, o.queDia ?? 'El día entero', dia)
  const h = paso * 2 - 2
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 -2 ${W} ${h}">${s}</svg>`, w: W, h }
}

// Las dos barras de una sesión (CX2): la gruesa, lo suyo de la semana; la fina, debajo y más oscura, lo de hoy; las
// dos en la misma escala, la de lo gastado entre todas esta semana
export function dosBarrasSvg(semana: number, hoy: number, color: string, ancho: number): string {
  const x1 = Math.max(semana > 0 ? 8 : 0, Math.min(1, semana) * ancho)
  const x2 = Math.max(hoy > 0 ? 3 : 0, Math.min(1, hoy) * ancho)
  // sin proporción fija: se estira o se encoge hasta llenar su fila (dibujoLleno)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="14" viewBox="0 0 ${ancho} 14" preserveAspectRatio="none">` +
    `<rect width="${ancho}" height="8" rx="4" fill="${T.pista}"/>` +
    (x1 ? `<rect width="${x1.toFixed(1)}" height="8" rx="4" fill="${color}"/>` : '') +
    `<rect y="11" width="${ancho}" height="3" rx="1.5" fill="${T.pista}"/>` +
    (x2 ? `<rect y="11" width="${x2.toFixed(1)}" height="3" rx="1.5" fill="${mezcla(color, 0.6, T.tarjeta)}"/>` : '') + '</svg>'
}

// Una barra fina de toda la tarjeta con un tramo de color: la parte de una sesión en lo gastado esta semana
export function parteSvg(desde: number, frac: number, color: string, ancho: number): string {
  const h = 5
  const x = Math.max(0, Math.min(1, desde)) * ancho
  const w = Math.max(frac > 0 ? 3 : 0, Math.min(ancho - x, frac * ancho))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${h}" viewBox="0 0 ${ancho} ${h}">` +
    `<rect width="${ancho}" height="${h}" rx="2.5" fill="${PISTA}"/>` +
    (w ? `<rect x="${x.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="2.5" fill="${color}"/>` : '') + '</svg>'
}
