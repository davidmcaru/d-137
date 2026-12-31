// Lo entregado de cada sesión, guardado por su clave (28-nov: «abierto, todo lo entregado de esa sesión»): hasta
// entonces vivía solo en la memoria de la sesión, con los 30 últimos, y se perdía al reiniciar la app. La clave es la de su
// enlace en la app (local_…), que no cambia aunque la app la reabra con otro id ni con /clear; fuera de la app, su id.
// Cada sesión escribe solo el suyo: d-137/entregado/<clave>.json. Lo que se ve lo elige el periodo de su tarjeta
import type { Entrega, Entregado } from '../types'
import { carpeta, leeTodo, norm } from './fichas'

export const DIR_ENTREGADO = 'entregado'
// Lo que se guarda como mucho de una sesión: lo más nuevo
const TOPE = 1000
const archivoDe = (clave: string) => clave.replace(/[^\w.-]/g, '_')

// Dos listas en una: cada archivo, una vez, con su última vez y lo que fue entonces; del más viejo al más nuevo
export function juntaEntregas(...listas: Entrega[][]): Entrega[] {
  const m = new Map<string, Entrega>()
  for (const l of listas) {
    for (const x of l) {
      const k = norm(x.ruta)
      const ya = m.get(k)
      if (!ya) m.set(k, x)
      else if ((x.cuando ?? 0) >= (ya.cuando ?? 0)) m.set(k, { ...x, ...(x.fuera ?? ya.fuera ? { fuera: x.fuera ?? ya.fuera } : {}) })
      else if (x.fuera && !ya.fuera) m.set(k, { ...ya, fuera: x.fuera })
    }
  }
  return [...m.values()].sort((a, b) => (a.cuando ?? 0) - (b.cuando ?? 0)).slice(-TOPE)
}

// Lo guardado de una sesión: undefined si aún no hay archivo; null si lo hay y no se puede leer (a medio escribir o roto),
// y entonces no se escribe encima (la revisión del 28-nov)
export async function leeEntregado($: any, clave: string): Promise<Entregado | null | undefined> {
  const ruta = `${await carpeta($)}/${DIR_ENTREGADO}/${archivoDe(clave)}.json`
  try {
    const g = JSON.parse(await $.fs.read(ruta)) as Entregado
    return g && Array.isArray(g.lista) ? g : null
  } catch {
    try {
      await $.fs.stat(ruta)
      return null
    } catch {
      return undefined
    }
  }
}
// Lo guardado de todas las sesiones, para el resumen
export async function leeEntregados($: any): Promise<Entregado[]> {
  const l = await leeTodo<Entregado>($, DIR_ENTREGADO)
  return l.filter(g => Array.isArray(g.lista))
}
export async function guardaEntregado($: any, g: Entregado) {
  await $.fs.write(`${await carpeta($)}/${DIR_ENTREGADO}/${archivoDe(g.clave)}.json`, JSON.stringify({ ...g, lista: g.lista.slice(-TOPE) }))
}

// Lo que se ve: lo de después de `desde` (el principio del periodo), lo más nuevo arriba
export const visibles = (l: Entrega[], desde: number) =>
  l.filter(x => (x.cuando ?? 0) > desde).sort((a, b) => (b.cuando ?? 0) - (a.cuando ?? 0))
// Lo de un periodo de la tarjeta: hoy (desde las 0:00), la semana (desde el lunes) o todo
export function delPeriodo(l: Entrega[], periodo: string, ahora: number): Entrega[] {
  const cero = new Date(ahora).setHours(0, 0, 0, 0)
  const lunes = cero - ((new Date(cero).getDay() + 6) % 7) * 86400000
  return visibles(l, periodo === 'hoy' ? cero : periodo === 'semana' ? lunes : 0)
}

// La lista desplegada, con su propio scroll (28-nov: «siempre visibles 5, 6 u 8… y anclado el pie… el scroll solo
// en medio, en la lista de archivos»): se ven VENTANA entregas, desde `desde`; la rueda encima de la lista la mueve y, en
// su principio o en su final, mueve el panel, como una lista con scroll de una página
export const VENTANA = 8
export const desdeValido = (desde: number, total: number) => Math.max(0, Math.min(Math.round(desde) || 0, Math.max(0, total - VENTANA)))
// Adónde va con la rueda (`by`, en filas: negativo, hacia arriba): null si cabe entera o ya está en ese borde (entonces
// se mueve el panel)
export function desplaza(desde: number, by: number, total: number): number | null {
  if (total <= VENTANA || !by) return null
  const ya = desdeValido(desde, total)
  const nuevo = desdeValido(ya + Math.sign(by) * Math.max(1, Math.round(Math.abs(by))), total)
  return nuevo === ya ? null : nuevo
}
