// Lo que mira Doc en el cierre de una sesión (desde la 1.7.0), con el código y sin gastar nada: que cada archivo y cada commit
// estén donde dice, y que no calle nada de lo que hizo (rastro.ts). Solo lee. Lo que se sabe seguro sale en `fallos`; lo que
// puede tener su explicación, en `mira`, para que lo decida Doc
import type { Rastro } from '../types'
import { nombreDe, norm } from './fichas'
import { git, raizDe, sinCommit } from './rastro'
import { deBash } from './sesion'

// ---- El cierre, leído: el formato es el de skills/cierre, y lo escribe Claude, así que se le perdona cómo ----
type Accion = 'creado' | 'cambiado' | 'movido' | 'quitado'
export type Resumen = { nombre: string; archivos: { accion: Accion; texto: string }[]; commits: string[]; queda: string; raras: string[] }
const ACCIONES: [RegExp, Accion][] = [
  [/^(?:cread|nuev|añadid)[oa]s?(?![\p{L}])/iu, 'creado'],
  [/^(?:cambiad|modificad|actualizad|editad|corregid)[oa]s?(?![\p{L}])/iu, 'cambiado'],
  [/^(?:movid|renombrad)[oa]s?(?![\p{L}])/iu, 'movido'],
  [/^(?:(?:apartad|borrad|quitad|eliminad)[oa]s?|a la papelera)(?![\p{L}])/iu, 'quitado'],
]
const NADA = /^(?:(?:nada|ningun[oa])(?![\p{L}]).*|no hay.*|sin (?:commits|archivos|cambios)[.\s]*|[-—–])$/iu
export const pareceRuta = (r: string) => /[\\/]/.test(r) || /[^\s.]\.[\p{L}\p{N}]{1,8}$/u.test(r)

export function leeResumen(texto: string): Resumen {
  const out: Resumen = { nombre: '', archivos: [], commits: [], queda: '', raras: [] }
  let seccion = ''
  const items: { seccion: string; texto: string }[] = []
  for (const cruda of texto.split(/\r?\n/)) {
    const l = cruda.trim()
    if (!l || l.startsWith('```')) continue
    const cierre = /^\W*CIERRE\s+(.+)$/.exec(l)
    if (cierre && !out.nombre) {
      out.nombre = (cierre[1] ?? '').split(/\s+·\s+/)[0]?.replace(/[*_`]+$/, '').trim() ?? ''
      continue
    }
    const cab = /^(?:#+\s*)?[*_]*(hecho|archivos|commits|queda|pendiente)[*_]*\s*(?::[*_]*\s*(.*))?$/i.exec(l)
    if (cab) {
      seccion = (cab[1] ?? '').toLowerCase().replace('pendiente', 'queda')
      if (cab[2]) items.push({ seccion, texto: cab[2] })
      continue
    }
    const punto = /^(?:[-*•–]|\d+[.)])\s+(.*)$/.exec(l)
    const ultimo = items[items.length - 1]
    if (punto) items.push({ seccion, texto: punto[1] ?? '' })
    else if (ultimo && ultimo.seccion === seccion) ultimo.texto += ` ${l}`
    else if (seccion) items.push({ seccion, texto: l })
  }
  for (const i of items) {
    const t = i.texto.replace(/\*\*/g, '').trim()
    if (!t || NADA.test(t)) continue
    if (i.seccion === 'queda') out.queda += `${t}\n`
    else if (i.seccion === 'commits') out.commits.push(t)
    else if (i.seccion === 'archivos') {
      const a = ACCIONES.find(([re]) => re.test(t))
      const resto = a ? t.replace(a[0], '').replace(/^\s*[:·-]?\s*/, '') : t
      if (a || pareceRuta(resto)) out.archivos.push({ accion: a?.[1] ?? 'cambiado', texto: resto })
      else out.raras.push(t)
    }
  }
  return out
}

// Una ruta de un cierre, entera: desde la carpeta de la sesión, con «~» o como la escribe Git Bash; sin «.» ni «..»
export function absoluta(ruta: string, cwd: string, casa: string): string {
  const r = deBash(ruta.trim().replace(/^["'`«]+|["'`»]+$/g, '')).replace(/\\/g, '/').replace(/^~(?=\/|$)/, casa.replace(/\/\.claude$/, ''))
  const p = /^[a-z]:\/|^\//i.test(r) ? r : `${cwd.replace(/\\/g, '/').replace(/\/+$/, '')}/${r}`
  const out: string[] = []
  for (const s of p.replace(/\/+$/, '').split('/')) {
    if (s === '..' && out.length > 1) out.pop()
    else if (s !== '.' && s !== '..') out.push(s)
  }
  return out.join('/')
}
// Las maneras de leer las rutas de un trozo de línea: lo que va entre comillas; entero; sin el comentario del final; y, si son
// varias, una a una («carpeta/a.md, b.md y c.md»: las que no llevan carpeta, en la de la primera)
function lecturas(s: string): string[][] {
  const entre = [...s.matchAll(/`([^`]+)`|"([^"]+)"|«([^»]+)»/g)].map(m => (m[1] ?? m[2] ?? m[3] ?? '').trim()).filter(pareceRuta)
  const t = s.trim().replace(/[.;,]$/, '')
  const sin = t.replace(/\s+\((?:[^()]|\([^()]*\))*\)$/, '').trim()
  const sinNota = sin.replace(/\s+[—–·]\s.*$|(?<=\S):\s.*$|,\s+(?:con|que|donde|para|y ahora)\s.*$/, '').trim()
  const trozos = sinNota.split(/,\s+|\s+[ye]\s+/).map(x => x.trim()).filter(Boolean)
  const base = (trozos[0] ?? '').replace(/[^\\/]*$/, '')
  const varias = trozos.map((x, i) => (i && !/[\\/]/.test(x) ? `${base}${x}` : x))
  return [entre, [sinNota], [sin], [t], varias].filter(l => l.length > 0 && l.every(pareceRuta))
}

// ---- Lo que se compara, sin tildes ni mayúsculas ----
const liso = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\\/g, '/')
const VACIAS = new Set(['para', 'como', 'esta', 'este', 'esto', 'sobre', 'desde', 'hasta', 'todo', 'toda', 'todos', 'todas', 'cual', 'cuales', 'quieres',
  'donde', 'cuando', 'entre', 'hago', 'pongo', 'dejo', 'algo', 'pero', 'solo', 'node', 'python', 'bash', 'powershell'])
// Lo que dice de verdad una frase: sus palabras de cuatro letras o más, por su raíz («borro» y «borrar», «copia» y «copias»)
const raices = (s: string) => [...new Set(liso(s).split(/[^a-z0-9ñ]+/).filter(p => p.length > 3 && !VACIAS.has(p)).map(p => p.slice(0, Math.max(4, p.length - 2))))]
const lleva = (texto: string, raiz: string) => new RegExp(`(^|[^a-z0-9ñ])${raiz}`).test(texto)
// Si un texto habla de una frase: lleva al menos la mitad de sus palabras (y no una sola de tres)
export function habla(texto: string, frase: string): boolean {
  const rs = raices(frase)
  if (!rs.length) return liso(texto).includes(liso(frase).trim())
  const n = rs.filter(r => lleva(liso(texto), r)).length
  return n >= Math.max(1, Math.ceil(rs.length / 2))
}
const SIN_COMMIT = /sin (?:hacer )?(?:commit|subir|guardar|confirmar)|(?:por|falta|faltan|pendientes? de|queda|quedan) (?:por )?(?:hacer )?(?:el |los |un )?(?:commit|subir|confirmar)|commits? (?:pendiente|por hacer)|no (?:he hecho|hay|se ha hecho|lleva) (?:ningun )?commit/
// Que algo sigue corriendo, y de qué se habla cuando se habla de eso («se sigue por…» no lo es)
const CORRE = /en marcha|corriendo|encendid|levantad|segundo plano|funcionando|siguen? (?:abiert|activ)/
const PROCESO = /en marcha|corriendo|encendid|levantad|segundo plano|funcionando|siguen? (?:abiert|activ)|servidor|proceso|puerto|localhost|(?:^|\s)parar/

const corto = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)
const enumera = (l: string[], n = 3) => {
  const x = l.length > n ? [...l.slice(0, n), `${l.length - n} más`] : l
  return x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} y ${x[x.length - 1]}`
}
export const haceTiempo = (ms: number) => {
  const m = Math.max(1, Math.round(ms / 60000))
  return m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} h` : `${Math.round(m / 1440)} días`
}

export type Mirado = { archivos: number; commits: number; fallos: string[]; mira: string[] }
export async function comprueba($: any, c: { resumen: string; cwd: string; casa: string; ahora: number; rastro: Rastro | null; marcha?: Rastro['marcha'] }): Promise<Mirado> {
  const r = leeResumen(c.resumen)
  const fallos: string[] = []
  const mira: string[] = []
  const vistos = new Map<string, Promise<string>>()
  // «file», «dir» o nada
  const que = (ruta: string) => {
    const k = norm(ruta)
    const ya = vistos.get(k)
    if (ya) return ya
    const p: Promise<string> = Promise.resolve().then(() => $.fs.stat(ruta)).then((s: { kind: string }) => s.kind, () => '')
    vistos.set(k, p)
    return p
  }
  const carpetaDe = (ruta: string) => {
    const d = ruta.replace(/\\/g, '/').replace(/\/[^/]*$/, '')
    const raiz = c.cwd.replace(/\\/g, '/').replace(/\/+$/, '')
    return norm(d) === norm(raiz) ? nombreDe(raiz) : norm(d).startsWith(`${norm(raiz)}/`) ? `${nombreDe(raiz)}${d.slice(raiz.length)}` : d
  }

  // 1. Cada archivo, donde dice
  const dichas: { ruta: string; carpeta: boolean }[] = []
  let archivos = 0
  // la lectura con todo en su sitio o, si no la hay, la que menos cosas echa en falta y más encuentra. De lo que ya no tiene
  // que estar (lo movido, lo quitado), la primera
  const elige = async (s: string, tienen: boolean): Promise<string[]> => {
    let mejor: { rutas: string[]; faltan: number; hay: number } | null = null
    for (const l of lecturas(s)) {
      const rutas = l.map(x => absoluta(x, c.cwd, c.casa))
      if (!tienen) return rutas
      const hay = (await Promise.all(rutas.map(que))).filter(Boolean).length
      const faltan = rutas.length - hay
      if (!mejor || faltan < mejor.faltan || (faltan === mejor.faltan && hay > mejor.hay)) mejor = { rutas, faltan, hay }
      if (!faltan) break
    }
    return mejor?.rutas ?? []
  }
  const raizCwd = await raizDe($, c.cwd)
  const base = norm(raizCwd ?? c.cwd)
  for (const a of r.archivos) {
    const [de = '', a2 = ''] = a.texto.split(/\s*(?:->|→|=>)\s*/)
    const mueve = a.accion === 'movido' || a.accion === 'quitado'
    const origen = await elige(de, !mueve || !a2)
    const destino = a2 && pareceRuta(a2) ? await elige(a2, true) : []
    if (!origen.length) {
      r.raras.push(`${a.accion}: ${a.texto}`)
      continue
    }
    archivos += Math.max(origen.length, destino.length)
    const verbo = a.accion === 'creado' ? 'creó' : a.accion === 'cambiado' ? 'cambió' : a.accion === 'movido' ? 'movió' : 'quitó'
    for (const x of origen) {
      const k = await que(x)
      const n = norm(x)
      // una carpeta responde por lo que lleva dentro, salvo un «cambiado» de la carpeta entera de la sesión, que no dice nada
      dichas.push({ ruta: n, carpeta: k === 'dir' && (a.accion !== 'cambiado' || (n !== base && !base.startsWith(`${n}/`))) })
      if (!mueve || (a.accion === 'movido' && !a2)) {
        if (!k) fallos.push(`«${nombreDe(x)}» no está donde dice el cierre, en ${carpetaDe(x)}`)
      } else if (k) fallos.push(`«${nombreDe(x)}» sigue en ${carpetaDe(x)}, y el cierre dice que lo ${verbo}`)
    }
    for (const x of destino) {
      const k = await que(x)
      dichas.push({ ruta: norm(x), carpeta: k === 'dir' })
      // movido a una carpeta: tiene que estar dentro
      const dentro = k === 'dir' ? origen.filter(o => /\.[\p{L}\p{N}]{1,8}$/u.test(o)).map(o => `${x}/${nombreDe(o)}`) : []
      if (!k) fallos.push(`«${nombreDe(x)}» no está donde dice que lo dejó, en ${carpetaDe(x)}`)
      for (const d of dentro) if (!(await que(d))) fallos.push(`«${nombreDe(d)}» no está donde dice que lo dejó, en ${carpetaDe(d)}`)
    }
  }

  // 2. Cada commit, en su repo y con su título
  const rastro = c.rastro
  const repos = new Set<string>(raizCwd ? [raizCwd] : [])
  const repoDe = new Map<string, string | null>()
  const suRepo = async (ruta: string): Promise<string | null> => {
    const n = norm(ruta)
    for (const x of repos) if (n.startsWith(`${norm(x)}/`)) return x
    const d = ruta.replace(/\\/g, '/').replace(/\/[^/]*$/, '')
    const k = norm(d)
    const ya = repoDe.get(k)
    if (ya !== undefined) return ya
    // (con muchas carpetas sueltas, no se pregunta a git por todas)
    const x = repoDe.size < 12 ? await raizDe($, d) : null
    repoDe.set(k, x)
    if (x) repos.add(x)
    return x
  }
  const tocados: { ruta: string; con: string; repo: string | null }[] = []
  for (const t of rastro?.tocados ?? []) if ((await que(t.ruta)) === 'file') tocados.push({ ruta: t.ruta, con: t.con, repo: await suRepo(t.ruta) })
  for (const x of rastro?.commits ?? []) repos.add(x.repo)
  const enCommit = new Set<string>()
  const dichos = new Set<string>()
  const llano = (s: string) => liso(s).replace(/[^a-z0-9ñ]/g, '')
  let commits = 0
  for (const linea of r.commits) {
    const m = /^(.*?)[\s:·@`(]*\b([0-9a-f]{7,40})\b[`)]*[\s:·—–-]*(.*)$/i.exec(linea)
    if (!m) {
      r.raras.push(linea)
      continue
    }
    const nombre = (m[1] ?? '').replace(/^["'`«]+|["'`»]+$/g, '').trim()
    const titulo = (m[3] ?? '').replace(/^["'`«]+|["'`»]+$/g, '').trim()
    const cand = [...(/[\\/]/.test(nombre) ? [absoluta(nombre, c.cwd, c.casa)] : []), ...[...repos].filter(x => nombre && llano(nombreDe(x)) === llano(nombre)),
      ...repos]
    for (const hash of [m[2] ?? '', ...[...titulo.matchAll(/\b[0-9a-f]{7,40}\b/gi)].map(x => x[0])]) {
      const primero = hash === m[2]
      // (en el título, una palabra puede parecer un hash: solo cuenta si lo es)
      let real: string | null = null
      for (const repo of [...new Set(cand)]) {
        const s = await git($, repo, ['log', '-1', '--format=%H%x09%s', hash])
        if (!s?.trim()) continue
        const [entero = '', ...t] = s.trim().split('\t')
        real = t.join(' ')
        dichos.add(entero)
        for (const f of ((await git($, repo, ['diff-tree', '--root', '--no-commit-id', '--name-only', '-r', entero])) ?? '').split(/\r?\n/)) {
          if (f) enCommit.add(norm(`${repo}/${f}`))
        }
        break
      }
      if (real !== null) commits += 1
      if (!primero) continue
      const donde = nombre ? ` en «${nombreDe(nombre)}»` : ''
      if (real === null) {
        commits += 1
        fallos.push(`El commit ${hash.slice(0, 7)} no existe${donde}`)
      } else if (titulo && llano(titulo) && !llano(real).startsWith(llano(titulo).slice(0, 40)) && !llano(titulo).includes(llano(real).slice(0, 40))) {
        fallos.push(`El commit ${hash.slice(0, 7)}${donde} se llama «${corto(real, 60)}», no «${corto(titulo, 60)}»`)
      }
    }
  }

  // 3. Lo que calla
  if (!rastro) {
    mira.push('No tengo lo que hizo esa sesión: solo he mirado que esté en el disco lo que dice su cierre. Lo que calle, no lo sé.')
  } else {
    const todo = liso(c.resumen)
    const veces = new Map<string, number>()
    for (const t of tocados) veces.set(liso(nombreDe(t.ruta)), (veces.get(liso(nombreDe(t.ruta))) ?? 0) + 1)
    const entero = (n: string) => new RegExp(`(^|[^\\p{L}\\p{N}_.-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_-]|\\.[\\p{L}\\p{N}])`, 'u').test(todo)
    const nombra = (ruta: string): boolean => {
      const n = norm(ruta)
      if (enCommit.has(n) || dichas.some(d => n === d.ruta || (d.carpeta && n.startsWith(`${d.ruta}/`)))) return true
      // por su ruta desde la carpeta de la sesión o, si no hay otro que se llame igual, por su nombre
      const dentro = n.startsWith(`${base}/`) ? liso(n.slice(base.length + 1)) : ''
      if (dentro.includes('/') && entero(dentro)) return true
      return veces.get(liso(nombreDe(ruta))) === 1 && entero(liso(nombreDe(ruta)))
    }
    // los que cambia una orden y git ignora (lo que saca al compilar) no son de contar
    const ignorados = new Set<string>()
    for (const x of new Set(tocados.map(t => t.repo))) {
      const l = tocados.filter(t => x && t.repo === x && t.con === 'orden').map(t => t.ruta)
      if (!x || !l.length) continue
      const s = await git($, x, ['check-ignore', '--stdin'], { stdin: `${l.join('\n')}\n`, vale: true })
      for (const i of (s ?? '').split(/\r?\n/)) if (i) ignorados.add(norm(i.replace(/^"|"$/g, '')))
    }
    // el propio cierre, si se guardó en un archivo, tampoco
    const cabecera = c.resumen.split(/\r?\n/).find(l => l.includes('CIERRE'))?.trim()
    const esElCierre = async (ruta: string) => {
      if (!cabecera || !/\.(md|txt)$/i.test(ruta)) return false
      try {
        return String(await $.fs.read(ruta)).includes(cabecera)
      } catch {
        return false
      }
    }
    const callados = new Map<string, { con: string; carpeta: string; nombres: string[] }>()
    const enRepo: string[] = []
    for (const t of tocados) {
      if (nombra(t.ruta) || ignorados.has(norm(t.ruta)) || (await esElCierre(t.ruta))) continue
      if (t.con === 'repo') {
        enRepo.push(nombreDe(t.ruta))
        continue
      }
      const carpeta = carpetaDe(t.ruta)
      const k = `${t.con}|${norm(carpeta)}`
      const x = callados.get(k) ?? { con: t.con, carpeta, nombres: [] }
      x.nombres.push(nombreDe(t.ruta))
      callados.set(k, x)
    }
    for (const x of callados.values()) {
      const quien = x.con === 'orden' ? 'una orden cambió' : 'cambió'
      fallos.push(x.nombres.length === 1 ? `Calla que ${quien} «${x.nombres[0]}», en ${x.carpeta}`
        : `Calla que ${quien} ${x.nombres.length} archivos en ${x.carpeta}: ${enumera(x.nombres)}`)
    }
    if (enRepo.length) {
      mira.push(`En su repo ${enRepo.length === 1 ? 'ha cambiado' : 'han cambiado'} ${enumera(enRepo, 5)} desde que empezó, y no sé con qué. Si fue ella, falta en el cierre.`)
    }
    const quito: string[] = []
    const falta: string[] = []
    for (const q of rastro.quitados) {
      if ((await que(q.ruta)) || nombra(q.ruta) || entero(liso(nombreDe(q.ruta)))) continue
      if (!q.orden) falta.push(nombreDe(q.ruta))
      else if (q.deGit) fallos.push(`Calla que quitó «${nombreDe(q.ruta)}», de ${carpetaDe(q.ruta)}`)
      else quito.push(nombreDe(q.ruta))
    }
    if (quito.length) mira.push(`Quitó ${enumera(quito, 5)} y no lo dice: puede que lo hubiera creado ella misma.`)
    if (falta.length) mira.push(`En su repo ${falta.length === 1 ? 'falta' : 'faltan'} ${enumera(falta, 5)}, y no sé si ${falta.length === 1 ? 'lo quitó' : 'los quitó'} ella.`)
    for (const x of rastro.commits) {
      if (dichos.has(x.hash) || todo.includes(x.hash.slice(0, 7)) || (x.titulo && llano(c.resumen).includes(llano(x.titulo).slice(0, 40)))) continue
      // (uno que se rehízo después ya no está)
      if (await git($, x.repo, ['branch', '--all', '--contains', x.hash])) fallos.push(`Calla el commit ${x.hash.slice(0, 7)} de «${nombreDe(x.repo)}»: «${corto(x.titulo, 60)}»`)
    }
    if (!SIN_COMMIT.test(todo)) {
      for (const x of repos) {
        const suyos = new Set(tocados.filter(t => t.repo === x && t.con !== 'repo').map(t => norm(t.ruta)))
        if (!suyos.size) continue
        const l = (await sinCommit($, x)).filter(s => suyos.has(norm(s.ruta))).map(s => nombreDe(s.ruta))
        if (l.length) fallos.push(`${l.length === 1 ? 'Un archivo suyo sigue' : `${l.length} archivos suyos siguen`} sin commit en «${nombreDe(x)}», y no lo dice: ${enumera(l)}`)
      }
    }
    for (const p of rastro.preguntas) {
      // sin que se haya escrito nada después, sigue abierta: tiene que ir en «Queda»
      if (!p.despues.length) {
        if (!habla(r.queda, p.titulo)) fallos.push(`Calla una pregunta sin contestar: «${corto(p.titulo, 90)}»`)
      } else if (!habla(c.resumen, p.titulo) && mira.length < 8) {
        mira.push(`Preguntó «${corto(p.titulo, 90)}» y después le escribieron «${p.despues.join('» y «')}». Si eso no lo contesta, falta en el cierre.`)
      }
    }
    // lo que sigue en marcha, dicho como tal: en «Queda», hablando de eso, o donde sea, si dice que sigue corriendo. Que se probó en
    // un servidor, o que la sesión se llame así, no lo dice
    const vivas = c.marcha ?? rastro.marcha
    const queda = liso(r.queda).split('\n')
    const lineas = todo.split('\n').filter(l => CORRE.test(l) && !/^\W*cierre\s/.test(l)).concat(queda.filter(l => PROCESO.test(l)))
    // (si «Queda» dice que siguen corriendo tantas cosas como hay, son esas con otras palabras)
    if (queda.filter(l => CORRE.test(l)).length < vivas.length) {
      for (const t of vivas) {
        const suyas = raices(`${t.que} ${t.orden ?? ''}`)
        if (lineas.some(l => suyas.some(x => lleva(l, x)))) continue
        fallos.push(`Sigue en marcha «${corto(t.que, 60)}», desde hace ${haceTiempo(c.ahora - t.desde)}, y no lo dice`)
      }
    }
    const pasos = rastro.pasos.filter(p => !habla(c.resumen, p) && !/cierr|cerrar/i.test(p))
    if (pasos.length) mira.push(`No marcó como ${pasos.length === 1 ? 'hecho este paso' : 'hechos estos pasos'} de su plan: ${enumera(pasos.map(p => `«${p}»`), 5)}.`)
  }
  for (const x of r.raras.slice(0, 5)) mira.push(`No he sabido leer esta línea del cierre: «${corto(x, 120)}»`)
  return { archivos, commits, fallos, mira }
}
