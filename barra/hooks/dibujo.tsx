// Cómo se pintan los botones en el escritorio: el icono en pixel art (o un emoji), solo o en una etiqueta con su nombre, y encima un botón
// en blanco, que es lo que se pulsa, porque dentro de uno de la app no cabe un dibujo. Donde no hay SVG (la terminal), un botón con su nombre
import type { RenderElement } from 'claude-code'

import type { Dibujo } from '../types'

export type El = any
const LETRA = "Inter, 'Segoe UI', system-ui, sans-serif"
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
// Lo que mide un texto, aproximado letra a letra y con holgura: un SVG no crece con su texto
function anchoTexto(texto: string, tam: number): number {
  let em = 0
  for (const c of texto) {
    em += /[ilj.,:;!|'·]/.test(c) ? 0.27 : /[ftrI\s]/.test(c) ? 0.34 : /[mwMW%]/.test(c) ? 0.86 : /[A-ZÁÉÍÓÚÑ]/.test(c) ? 0.67 : /[0-9]/.test(c) ? 0.58 : 0.56
  }
  return Math.ceil(em * tam * 1.07)
}
// Los píxeles de un dibujo, juntados por tramos de una fila y en un trazado por color, para que pese poco
function pixeles(d: Dibujo): string {
  const porColor = new Map<string, string>()
  d.filas.forEach((f, y) => {
    for (let x = 0; x < f.length;) {
      const ch = f[x] ?? '.'
      let w = 1
      while (f[x + w] === ch) w += 1
      const color = ch === '.' ? undefined : d.pal[ch]
      if (color) porColor.set(color, `${porColor.get(color) ?? ''}M${x} ${y}h${w}v1h-${w}z`)
      x += w
    }
  })
  return `<g shape-rendering="crispEdges">${[...porColor].map(([c, t]) => `<path fill="${esc(c)}" d="${t}"/>`).join('')}</g>`
}
// El icono, a tantos píxeles de pantalla por cada uno del dibujo: lo que mide y lo que pinta, desde su esquina
export type Icono = Dibujo | string
function pinta(i: Icono, escala: number): { w: number; alto: number; svg: string } {
  if (typeof i === 'string') {
    const lado = 11 * escala
    return { w: lado, alto: lado, svg: `<text x="${lado / 2}" y="${(lado * 0.85).toFixed(1)}" text-anchor="middle" font-size="${(lado * 0.82).toFixed(1)}">${esc(i)}</text>` }
  }
  return { w: Math.max(1, ...i.filas.map(f => f.length)) * escala, alto: i.filas.length * escala, svg: `<g transform="scale(${escala})">${pixeles(i)}</g>` }
}
const dibujo = (w: number, alto: number, s: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${alto}" viewBox="0 0 ${w} ${alto}">${s}</svg>`

// (nada aquí se puede llamar «h»: es como se llama la función con la que se arma el JSX)
function pulsable(el: El, key: string, svg: string, w: number, alto: number, nombre: string, alPulsar: (ev?: any) => void): RenderElement {
  const { Box, Button, Svg } = el
  if (!Svg) return <Button key={key} label={nombre} variant="secondary" onPress={alPulsar} />
  // el botón, con los caracteres en blanco (U+2800, unos 9,8 px cada uno) que caben, y una columna de más por lado, para que no se corte
  return (
    <Box key={`${key}-k`} position="relative" flexShrink={0}>
      <Svg source={svg} alt={nombre} width={w} height={alto} />
      <Box position="absolute" top={0} bottom={0} left={-1} right={-1} justifyContent="center" alignItems="center">
        <Button key={key} label={'⠀'.repeat(Math.max(1, Math.floor((w - 8) / 9.8)))} plain onPress={alPulsar} />
      </Box>
    </Box>
  )
}
export function suelto(el: El, key: string, icono: Icono, nombre: string, alPulsar: (ev?: any) => void): RenderElement {
  const i = pinta(icono, 2)
  return pulsable(el, key, dibujo(i.w, i.alto, i.svg), i.w, i.alto, nombre, alPulsar)
}
// Un aviso en gris, sin caja, que también se pulsa
export function nota(el: El, key: string, texto: string, alPulsar: (ev?: any) => void): RenderElement {
  const w = anchoTexto(texto, 12) + 12
  return pulsable(el, key, dibujo(w, 22, `<text x="6" y="15" font-family="${LETRA}" font-size="12" fill="#9a9a96">${esc(texto)}</text>`), w, 22, texto, alPulsar)
}
export function etiqueta(el: El, key: string, icono: Icono, nombre: string, alPulsar: (ev?: any) => void): RenderElement {
  const i = pinta(icono, 1.5)
  const alto = 28
  const w = Math.round(27 + i.w + anchoTexto(nombre, 12.5))
  return pulsable(el, key, dibujo(w, alto, `<rect x="0.5" y="0.5" width="${w - 1}" height="${alto - 1}" rx="8" fill="#bdf0ff1f" stroke="#bdf0ff47"/>` +
    `<g transform="translate(9 ${(alto - i.alto) / 2})">${i.svg}</g>` +
    `<text x="${16 + i.w}" y="18.5" font-family="${LETRA}" font-size="12.5" font-weight="500" fill="#f5f4ef">${esc(nombre)}</text>`), w, alto, nombre, alPulsar)
}
