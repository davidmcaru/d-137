// La página del resumen (/resumen): un solo archivo con todo dentro (las cifras, los dibujos, las letras y el aspecto elegido),
// que se abre sin internet, se guarda y se manda tal cual. Se monta con las piezas de recursos/resumen
import { diaDe } from './fichas'
import { docDe, fijaDe, pixelado, retrato } from './dibujos'
import { llano } from './resumen'
import type { Resumen } from './resumen'

// Los dos aspectos, con lo que se lee de cada uno al preguntarlo y sus letras: lo que cuentan y el visor son los mismos. El primero es
// el de por defecto
export type Aspecto = 'panel' | 'consola'
export const ASPECTOS: Record<Aspecto, { nombre: string; dice: string; letras: string[] }> = {
  panel: { nombre: 'El panel', dice: 'Fichas, barras y calendario, como el panel. El de por defecto', letras: ['Inter'] },
  consola: { nombre: 'La consola', dice: 'Letra de máquina y barras de cuadritos, como una terminal', letras: ['Inter', 'JetBrains Mono'] },
}
// El aspecto que se dice detrás de la orden, o en «Otra»
export function aspectoDicho(texto: string): Aspecto | null {
  const t = llano(texto)
  return /\bpanel\b/.test(t) ? 'panel' : /\b(consola|terminal)\b/.test(t) ? 'consola' : null
}
const LETRAS: Record<string, [string, string]> = { Inter: ['Inter.woff2', '100 900'], 'JetBrains Mono': ['JetBrainsMono.woff2', '100 800'] }
const miles = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.')

export async function paginaDe($: any, r: Resumen, o: { aspecto: Aspecto; ahora: number }): Promise<string> {
  const dir = `${$.plugin.root}/recursos/resumen`
  const texto = async (f: string) => String(await $.fs.read(`${dir}/${f}`)).replace(/\r\n/g, '\n')
  const [pagina, estilo, js, tipos] = await Promise.all([
    texto('pagina.html'), Promise.all(['visor', 'sencillo', o.aspecto].map(c => texto(`${c}.css`))),
    Promise.all(['comun', 'sencillo', o.aspecto, 'visor'].map(c => texto(`${c}.js`))),
    Promise.all(ASPECTOS[o.aspecto].letras.map(async l => {
      const [f, peso] = LETRAS[l] as [string, string]
      const { base64 } = (await $.fs.read(`${dir}/letras/${f}`, { as: 'bytes' })) as { base64: string }
      return `@font-face { font-family: '${l}'; src: url(data:font/woff2;base64,${base64}) format('woff2'); font-weight: ${peso}; font-display: block; }`
    })),
  ])
  // los dibujos: el de cada personaje que ha trabajado y los de las fichas; y el nombre del mod y las cifras grandes, en su letra
  // de píxeles
  const svg: Record<string, { svg: string; w: number; h: number }> = {}
  const pon = (k: string, f: { svg: string; w: number; h: number }) => { svg[k] = { svg: f.svg, w: f.w, h: f.h } }
  for (const t of new Set(['M-01', ...r.reparto.map(x => x.tag), ...[...r.sesiones, ...r.dia.ses].map(x => x.tag).filter((x): x is string => !!x)])) pon(t, retrato(t))
  pon('doc', docDe('normal'))
  for (const k of ['genio', 'pajaro'] as const) pon(k, fijaDe(k))
  for (const [k, t] of [['LOGO', 'D-137'], ['P_H', `${miles(r.total.h)} H`], ['P_R', miles(r.racha.n)]] as const) pon(k, pixelado(t, 'currentColor', 1))
  const D = { ...r, svg, hecho: diaDe(o.ahora), marca: 'D-137', orden: '/resumen', sinCara: 'M-01' }
  // (con funciones, que en el texto que sustituye «$&» significa otra cosa; y sin «<» dentro de los datos, que cerraría el guion)
  return pagina.replace('/*ESTILO*/', () => [...tipos, ...estilo].join('\n'))
    .replace('/*DATOS*/', () => `window.D = ${JSON.stringify(D).replace(/</g, '\\u003c')}`)
    .replace('/*CODIGO*/', () => js.join('\n').replace(/<\/script/g, '<\\/script'))
}
