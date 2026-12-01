// Las gráficas del panel, en SVG: la barra de los pasos del turno y su cascada (MP10, elegida en la iteración 2), la
// semana día a día y el mapa de las horas de «Cuota». Van sin ancho fijo cuando ocupan toda la tarjeta: el panel las
// pinta al ancho que haya (hasta el suyo) y con su proporción
import type { DiaSemana } from './calculos'
import { mezcla, T } from './kit'

const PISTA = 'rgba(128,128,128,0.22)'
const TEXTO = '#8b8b86'
const LETRA = 'Inter, Segoe UI, system-ui, sans-serif'
const n1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',')

export type Tramo = { desde: number; hasta: number; color: string; vivo?: boolean }

// El borde a trazos de un cuadro, con rayitas rellenas (el panel del escritorio no pinta los trazos de un SVG)
function aTrazos(x: number, y: number, w: number, h: number, color: string, paso = 3): string {
  let s = ''
  for (let i = 0; i < w; i += paso * 2) {
    const l = Math.min(paso, w - i).toFixed(1)
    s += `<rect x="${(x + i).toFixed(1)}" y="${y.toFixed(1)}" width="${l}" height="1.2" fill="${color}"/>` +
      `<rect x="${(x + i).toFixed(1)}" y="${(y + h - 1.2).toFixed(1)}" width="${l}" height="1.2" fill="${color}"/>`
  }
  for (let j = 0; j < h; j += paso * 2) {
    const l = Math.min(paso, h - j).toFixed(1)
    s += `<rect x="${x.toFixed(1)}" y="${(y + j).toFixed(1)}" width="1.2" height="${l}" fill="${color}"/>` +
      `<rect x="${(x + w - 1.2).toFixed(1)}" y="${(y + j).toFixed(1)}" width="1.2" height="${l}" fill="${color}"/>`
  }
  return s
}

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

// La semana, día a día (de lunes a domingo): una barra por día, con lo gastado encima; la media de ese día, una raya
// ámbar; en los que faltan, lo que tocaría para acabar cerca del 100 %, en verde y a trazos; y donde la cuota se
// renueva, una raya vertical a trazos con «se renueva». `cifrasMedia`: si se ven las cifras de la media, con el ojo de
// sus botones (1-dic); sin ellas, la raya ámbar sigue, y las cifras de las barras se quedan donde estaban, para que
// no salten al pulsarlo
export function semanaSvg(dias: DiaSemana[], ancho: number, o: { cifrasMedia?: boolean } = {}): string {
  const cifrasMedia = o.cifrasMedia !== false
  const alto = 140
  const base = 118
  const arriba = 22
  const max = Math.max(1, ...dias.map(d => Math.max(d.valor ?? 0, d.media ?? 0, d.toca ?? 0))) * 1.08
  const col = ancho / dias.length
  const bw = Math.min(38, col * 0.62)
  const y = (v: number) => base - (v / max) * (base - arriba)
  let s = ''
  dias.forEach((d, i) => {
    const cx = col * i + col / 2
    const x = cx - bw / 2
    if (d.renueva && i > 0) {
      const xr = (col * i).toFixed(1)
      for (let yy = 14; yy < base + 4; yy += 6) s += `<rect x="${xr}" y="${yy}" width="1" height="3" fill="#8e8c85"/>`
      s += `<text x="${xr}" y="9" text-anchor="middle" font-size="9" fill="#8e8c85" font-family="${LETRA}">se renueva</text>`
    }
    // Las cifras de la barra (o de lo que tocaría) y de la media (28-nov: «ponla con números encima o debajo… el
    // mismo color de la línea», y «que quede el que tiene mayor número arriba»): la de la barra, encima de su barra; la de la
    // media, encima de su raya o, si ahí choca con la otra o no cabe, debajo. Si la raya pasaría por la cifra de la barra
    // (la media es algo mayor y su raya queda justo encima de la barra), la de la media va encima de la raya y la de la
    // barra, debajo. La que cae dentro de una barra, sobre un fondo oscuro
    const ym = d.media !== null ? y(d.media) : null
    const cifra = d.valor ?? d.toca
    const yy = cifra !== null ? y(cifra) : null
    let yc: number | null = yy !== null ? yy - 6 : null
    let yt: number | null = null
    if (ym !== null) {
      const caja = (yb: number): [number, number] => [yb - 10, yb + 2]
      const choca = (yb: number) => yc !== null && !(caja(yb)[1] < yc - 11 || yc + 2 < caja(yb)[0])
      const encima = ym - 4
      const debajo = ym + 12
      const cabeArriba = caja(encima)[0] >= 12
      const cabeAbajo = debajo <= base - 2
      if (yy !== null && ym > yy - 19 && ym < yy - 1) {
        if (cabeArriba && cabeAbajo) [yt, yc] = [encima, debajo]
        // (sin la cifra de la media, la de la barra ocupa su sitio, justo debajo de la raya, sin dejar el hueco)
        else if (cabeAbajo) [yt, yc] = [debajo, cifrasMedia ? debajo + 13 : debajo]
        else [yt, yc] = [encima - 13, encima]
      } else yt = (choca(encima) || !cabeArriba) && cabeAbajo ? debajo : encima
    }
    const fondo = (yb: number, texto: string, por: number) => {
      const w = 6 + texto.length * por
      return `<rect x="${(cx - w / 2).toFixed(1)}" y="${(yb - 10).toFixed(1)}" width="${w.toFixed(1)}" height="13" rx="3" fill="#232321" fill-opacity="0.9"/>`
    }
    if (yy !== null && yc !== null && (d.valor !== null || d.toca !== null)) {
      const esValor = d.valor !== null
      const texto = n1((esValor ? d.valor : d.toca) as number)
      // (un día sin nada, una barra mínima, para que se vea que cuenta; 1-dic)
      const minima = esValor && base - yy < 3
      s += `<rect x="${x.toFixed(1)}" y="${(minima ? base - 3 : yy).toFixed(1)}" width="${bw.toFixed(1)}" height="${(minima ? 3 : base - yy).toFixed(1)}" rx="${minima ? 1.5 : 3}" ` +
        (esValor ? `fill="${d.hoy ? '#9fe3ff' : '#6b6b67'}"/>` : 'fill="rgba(87,194,122,0.10)"/>' + aTrazos(x, yy, bw, base - yy, '#57c27a'))
      if (yc > yy - 2) s += fondo(yc, texto, 6.2)
      s += `<text x="${cx.toFixed(1)}" y="${yc.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" ` +
        `fill="${esValor ? (d.hoy ? '#9fe3ff' : '#c9c9c4') : '#57c27a'}" font-family="${LETRA}">${texto}</text>`
    }
    if (d.media !== null && ym !== null && yt !== null) {
      const texto = n1(d.media)
      s += `<rect x="${(x - 4).toFixed(1)}" y="${(ym - 1).toFixed(1)}" width="${(bw + 8).toFixed(1)}" height="2" fill="#e2b93b"/>`
      if (cifrasMedia) {
        s += fondo(yt + 1, texto, 5.6)
        s += `<text x="${cx.toFixed(1)}" y="${yt.toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#e2b93b" ` +
          `font-family="${LETRA}">${texto}</text>`
      }
    }
    s += `<text x="${cx.toFixed(1)}" y="${base + 16}" text-anchor="middle" font-size="11" ` +
      `fill="${d.hoy ? '#e8e6e3' : TEXTO}" font-weight="${d.hoy ? 700 : 400}" font-family="${LETRA}">${d.nombre}</text>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">${s}</svg>`
}
// Los dos dibujos de su leyenda (CX2): la raya ámbar de la media y el cuadro a trazos de lo que tocaría
export const rayaMedia = () => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 10"><rect y="4" width="14" height="2" fill="#e2b93b"/></svg>'
export const cuadroTrazos = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11">${aTrazos(0, 0, 11, 11, '#57c27a', 2)}</svg>`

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
export const AZUL_SUELE = '#a8e6ff'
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
