// Lo compartido entre sesiones, en %USERPROFILE%\.claude\d-137 (hasta el 3-nov, en .claude\coordinador): la ficha de
// cada sesión (<id>.json, que renueva cada 3 s, el latido; la que lleva 20 s sin renovarla ya no cuenta), su registro del
// día (registro\<id>.json: lo que gastó y lo que hizo, aunque se cierre), su histórico (historico\<id>.json: lo de cada
// día, sin caducar y aunque se borre) y la cuota de todas (cuota.json, que escribe una sola sesión). Las fichas de los
// mods de antes se leen igual: lo que les falta sale vacío
import type { CuotaGlobal, Ficha, HechosSesion, Historico, Registro, Repo, Tramo } from '../types'
import { porNombre } from './ajustes'

// Los personajes que se reparten entre las sesiones (26-oct): los Martys y los de reserva, con su nombre. El de dos
// cabezas (M-06) y el afro (M-07) se quitaron del todo el 28-oct: la sesión que aún tenga uno coge otro (reparto.ts)
export const TAGS = ['M-01', 'M-02', 'M-03', 'M-04', 'M-05', 'M-08', 'Verano', 'Liz', 'Gerardo', 'Copito', 'Terror', 'Pompis',
  'Mantequillo', 'Michi',
  // los nuevos de la iteración 7 de Diseno-Personajes que se eligieron el 28-oct
  'Poli', 'Vaquero', 'Pirata', 'Gecko', 'Ciclope', 'Toxico', 'MiniDoc', 'Astronauta', 'Pepinillo', 'Pecas', 'Ronin']
// El nombre que se ve de cada uno (26-oct: los Martys, por su nombre y no por su código); los de reserva ya se
// llaman por el suyo. El original, «Marty D-137», y los disfrazados, por lo que son, sin «Marty» delante (28-oct:
// «Astronauta», no «Marty Astronauta»)
const NOMBRES: Record<string, string> = {
  'M-01': 'Marty D-137', 'M-02': 'Azul', 'M-03': 'Evil', 'M-04': 'Mutante', 'M-05': 'Xenomarty', 'M-08': 'Martinator',
  Ciclope: 'Cíclope', Toxico: 'Tóxico', MiniDoc: 'Mini Doc',
}
export const nombreTag = (tag: string | undefined) => (tag ? NOMBRES[tag] ?? tag : '')
// La sesión maestra (desde la 1.7.0): de las abiertas, la última en la que se llamó a Doc. En los paneles va con la cara y el
// nombre de Doc; en el disco sigue con su personaje de siempre (`suyo`), que recupera si se llama a Doc en otra
export const maestraDe = (fs: (Ficha | null)[]): Ficha | null =>
  fs.reduce<Ficha | null>((m, f) => (f?.doc && f.doc > (m?.doc ?? 0) ? f : m), null)
export const comoDoc = (f: Ficha, m: Ficha | null): Ficha => (m?.id === f.id && f.tag && f.tag !== 'Doc' ? { ...f, tag: 'Doc', suyo: f.tag } : f)
export const esDoc = (f: Ficha) => f.tag === 'Doc'
// El orden de las sesiones en los paneles: Doc, la primera, y las demás por su personaje
export const porPersonaje = (x: Ficha, y: Ficha) => Number(esDoc(y)) - Number(esDoc(x)) || x.tag.localeCompare(y.tag)
// El personaje con su rótulo («Xenomarty Web»); si son lo mismo (una sesión que se llama «Doc»), una vez
export const conRotulo = (f: Ficha, rotulo = f.rotulo, sep = ' ') =>
  (f.rotulo.toLowerCase() === nombreTag(f.tag).toLowerCase() ? nombreTag(f.tag) : `${nombreTag(f.tag)}${sep}${rotulo}`)
const MUERTA = 20000
const OLVIDA = 10 * 60 * 1000
export const NO_FICHAS = ['doc.json', 'cuota.json']

export const nombreDe = (r: string) => r.split(/[\\/]/).filter(Boolean).pop() ?? r
export const norm = (r: string) => r.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
const dos = (n: number) => String(n).padStart(2, '0')
// El día de un instante, en la hora del PC: «2026-10-26»
export function diaDe(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

let CASA = ''
export async function casa($: any): Promise<string> {
  if (!CASA) {
    const c = (await $.env.get('USERPROFILE')) ?? (await $.env.get('HOME')) ?? '.'
    CASA = `${String(c).replace(/\\/g, '/')}/.claude`
  }
  return CASA
}
export async function carpeta($: any): Promise<string> {
  return `${await casa($)}/d-137`
}
// La carpeta compartida se llamaba «coordinador» hasta el 3-nov (cada mod, con la suya y con su nombre). La primera
// vez que arranca este código, lo de allí se copia aquí: las fichas y lo demás de la raíz, el registro y el histórico, que
// no caduca. Lo que ya esté aquí no se pisa (otra sesión puede haber empezado a escribir), cada sesión lo hace antes de
// leer nada, y una marca dice que ya está hecho. La de antes no se toca: se aparta cuando ya no la usa nadie
const VIEJA = 'coordinador'
export async function migra($: any): Promise<number> {
  const nueva = await carpeta($)
  try {
    await $.fs.stat(`${nueva}/.migrado`)
    return 0
  } catch {
    // aún no
  }
  const vieja = `${await casa($)}/${VIEJA}`
  let n = 0
  const copia = async (sub: string) => {
    let lista: { name: string; kind: string }[] = []
    try {
      lista = await $.fs.list(`${vieja}${sub}`)
    } catch {
      return
    }
    for (const f of lista) {
      if (f.kind === 'dir' && !sub && (f.name === 'registro' || f.name === 'historico')) await copia(`/${f.name}`)
      if (f.kind !== 'file' || !/\.(json|html)$/.test(f.name)) continue
      const destino = `${nueva}${sub}/${f.name}`
      try {
        await $.fs.stat(destino)
        continue
      } catch {
        // no está: se copia
      }
      try {
        await $.fs.write(destino, String(await $.fs.read(`${vieja}${sub}/${f.name}`)))
        n += 1
      } catch {
        // uno a medio escribir: lo vuelve a escribir su sesión
      }
    }
  }
  await copia('')
  await $.fs.write(`${nueva}/.migrado`, `Copiado de .claude\\${VIEJA}: ${n} archivos, el ${new Date(await $.clock.now()).toISOString()}\n`)
  return n
}

function completa(r: Partial<Ficha> & { id: string; tag: string; latido: number }): Ficha {
  return {
    ...r,
    nombre: r.nombre ?? r.rotulo ?? '',
    rotulo: r.propio ? r.rotulo ?? r.tag : sinTag(r.rotulo ?? r.tag),
    desde: r.desde ?? r.latido,
    estado: r.estado === 'trabajando' ? 'trabajando' : 'esperando',
    turno: r.turno ?? 0,
    paso: r.paso ?? '',
    toca: Array.isArray(r.toca) ? r.toca : [],
    decisiones: Array.isArray(r.decisiones) ? r.decisiones : [],
    archivos: Array.isArray(r.archivos) ? r.archivos : [],
    espera: r.espera ?? null,
    marcha: Array.isArray(r.marcha) ? r.marcha : [],
    acabadas: Array.isArray(r.acabadas) ? r.acabadas : [],
    gasto: typeof r.gasto === 'number' ? r.gasto : null,
    tocados: Array.isArray(r.tocados) ? r.tocados : [],
  }
}

export async function leeTodas($: any): Promise<Ficha[]> {
  const dir = await carpeta($)
  const ahora = await $.clock.now()
  let lista: { name: string; kind: string; mtimeMs: number }[] = []
  try {
    lista = await $.fs.list(dir)
  } catch {
    return []
  }
  const out: Ficha[] = []
  for (const f of lista) {
    if (f.kind !== 'file' || !f.name.endsWith('.json') || NO_FICHAS.includes(f.name)) continue
    // Queda una ficha por cada sesión que se abrió alguna vez (el motor no deja borrar): las que llevan rato sin latir
    // ni se abren
    if (ahora - f.mtimeMs > OLVIDA) continue
    try {
      const r = completa(JSON.parse(await $.fs.read(`${dir}/${f.name}`)))
      if (!r.cerrada && ahora - r.latido < MUERTA) out.push(r)
    } catch {
      // una ficha a medio escribir: se lee en el latido siguiente
    }
  }
  return out
}

export async function guarda($: any, f: Ficha) {
  await $.fs.write(`${await carpeta($)}/${f.id}.json`, JSON.stringify(f))
}

// Todo lo de una carpeta de las nuestras, para el resumen (resumen.ts): lo que no se pueda leer, sin ello
export async function leeTodo<T extends object>($: any, dir: string): Promise<T[]> {
  const ruta = `${await carpeta($)}/${dir}`
  let lista: { name: string; kind: string }[] = []
  try {
    lista = await $.fs.list(ruta)
  } catch {
    return []
  }
  const l = await Promise.all(lista.filter(f => f.kind === 'file' && f.name.endsWith('.json')).map(async f => {
    try {
      return JSON.parse(await $.fs.read(`${ruta}/${f.name}`)) as T
    } catch {
      return null
    }
  }))
  return l.filter((x): x is Awaited<T> & T => !!x && typeof x === 'object')
}
// El registro de cada sesión: los de la última semana y pico, para «Cuota» (lo de las sesiones ya cerradas, también)
export async function leeRegistros($: any): Promise<Registro[]> {
  const dir = `${await carpeta($)}/registro`
  const ahora = await $.clock.now()
  let lista: { name: string; kind: string; mtimeMs: number }[] = []
  try {
    lista = await $.fs.list(dir)
  } catch {
    return []
  }
  const out: Registro[] = []
  for (const f of lista) {
    if (f.kind !== 'file' || !f.name.endsWith('.json') || ahora - f.mtimeMs > 9 * 86400000) continue
    try {
      const r = JSON.parse(await $.fs.read(`${dir}/${f.name}`)) as Registro
      if (r && typeof r.id === 'string' && r.dias) out.push(r)
    } catch {
      // uno a medio escribir
    }
  }
  return out
}
export async function guardaRegistro($: any, r: Registro) {
  const dias = Object.keys(r.dias).sort().slice(-9)
  const limpio = { ...r, dias: Object.fromEntries(dias.map(d => [d, r.dias[d]])) }
  await $.fs.write(`${await carpeta($)}/registro/${r.id}.json`, JSON.stringify(limpio))
}
// Los históricos de todas las sesiones que ha habido. Se leen cada medio minuto y casi ninguno cambia: el que no, de lo ya
// leído
const HISTORICOS = new Map<string, { mtimeMs: number; h: Historico }>()
export async function leeHistoricos($: any): Promise<Historico[]> {
  const dir = `${await carpeta($)}/historico`
  let lista: { name: string; kind: string; mtimeMs: number }[] = []
  try {
    lista = await $.fs.list(dir)
  } catch {
    return []
  }
  const out: Historico[] = []
  for (const f of lista) {
    if (f.kind !== 'file' || !f.name.endsWith('.json')) continue
    const ya = HISTORICOS.get(f.name)
    if (ya?.mtimeMs === f.mtimeMs) {
      out.push(ya.h)
      continue
    }
    try {
      const h = JSON.parse(await $.fs.read(`${dir}/${f.name}`)) as Historico
      if (h && typeof h.id === 'string' && h.dias) {
        HISTORICOS.set(f.name, { mtimeMs: f.mtimeMs, h })
        out.push(h)
      }
    } catch {
      // uno a medio escribir: el de la última vez, para que la suma no baje hasta leerlo entero
      if (ya) out.push(ya.h)
    }
  }
  return out
}
export async function guardaHistorico($: any, h: Historico) {
  HISTORICOS.delete(`${h.id}.json`)
  await $.fs.write(`${await carpeta($)}/historico/${h.id}.json`, JSON.stringify(h))
}
// Lo hecho de cada sesión, sin caducar (d-137/hecho/<id>.json; desde el 1-dic, para «Lo hecho» por mes y por año): como
// los históricos, se leen cada medio minuto, y el que no ha cambiado, de lo ya leído
const HECHOS = new Map<string, { mtimeMs: number; h: HechosSesion }>()
export async function leeHechos($: any): Promise<HechosSesion[]> {
  const dir = `${await carpeta($)}/hecho`
  let lista: { name: string; kind: string; mtimeMs: number }[] = []
  try {
    lista = await $.fs.list(dir)
  } catch {
    return []
  }
  const out: HechosSesion[] = []
  for (const f of lista) {
    if (f.kind !== 'file' || !f.name.endsWith('.json')) continue
    const ya = HECHOS.get(f.name)
    if (ya?.mtimeMs === f.mtimeMs) {
      out.push(ya.h)
      continue
    }
    try {
      const h = JSON.parse(await $.fs.read(`${dir}/${f.name}`)) as HechosSesion
      if (h && typeof h.id === 'string' && Array.isArray(h.hechos)) {
        HECHOS.set(f.name, { mtimeMs: f.mtimeMs, h })
        out.push(h)
      }
    } catch {
      // uno a medio escribir: el de la última vez
      if (ya) out.push(ya.h)
    }
  }
  return out
}
export async function guardaHechos($: any, h: HechosSesion) {
  HECHOS.delete(`${h.id}.json`)
  await $.fs.write(`${await carpeta($)}/hecho/${h.id}.json`, JSON.stringify(h))
}
// Cada cuenta de Claude tiene su cuota, que se renueva a su hora, así que lo gastado se apunta por cuenta, cada una en su
// archivo (17-dic). Cuál es
// la de esta sesión lo dice la app al abrirla; en la terminal, que no lo dice, la última que se usó. Aquí, por el principio de
// sus códigos (la cuenta y su organización: una misma cuenta puede tener dos planes)
let cuentaApp: string | undefined
async function cuentaDe($: any, tramos: Tramo[]): Promise<string> {
  if (cuentaApp === undefined) {
    const [c, o] = [await $.env.get('CLAUDE_CODE_ACCOUNT_UUID'), await $.env.get('CLAUDE_CODE_ORGANIZATION_UUID')]
      .map(x => String(x ?? '').replace(/[^0-9a-z]/gi, '').slice(0, 8))
    cuentaApp = c ? `${c}-${o || '0'}` : ''
  }
  return cuentaApp || (tramos[tramos.length - 1]?.cuenta ?? '')
}
async function leeTramos($: any): Promise<Tramo[] | null> {
  const ruta = `${await carpeta($)}/cuota/cuentas.json`
  try {
    const l = (JSON.parse(await $.fs.read(ruta)) as { tramos?: Tramo[] }).tramos
    return Array.isArray(l) ? l.filter(t => t && typeof t.desde === 'number' && typeof t.cuenta === 'string') : null
  } catch {
    try {
      await $.fs.stat(ruta)
      return null
    } catch {
      return []
    }
  }
}
// Al abrirse la sesión: su cuenta y, si no es la última que se usó, desde cuándo se usa esta (la primera, desde siempre)
export async function apuntaCuenta($: any): Promise<string> {
  const tramos = await leeTramos($)
  const cuenta = await cuentaDe($, tramos ?? [])
  if (tramos && cuenta && tramos[tramos.length - 1]?.cuenta !== cuenta) {
    const desde = tramos.length ? await $.clock.now() : 0
    try {
      await $.fs.write(`${await carpeta($)}/cuota/cuentas.json`, JSON.stringify({ tramos: [...tramos, { desde, cuenta }] }))
    } catch {
      // sin poder escribirlo, lo apunta la siguiente que se abra
    }
  }
  return cuenta
}
// Las horas de cada día en que se usaba otra cuenta, desde el primer día con algo de esta: cada hora es de la que estaba
// puesta a su mitad
export function horasDeOtra(tramos: Tramo[], cuenta: string, primero: string, ahora: number): Record<string, string> {
  const out: Record<string, string> = {}
  if (tramos.every(t => t.cuenta === cuenta)) return out
  const ultimos = [...tramos].reverse()
  const de = (t: number) => ultimos.find(x => x.desde <= t)?.cuenta ?? tramos[0]?.cuenta
  for (let d = new Date(`${primero}T12:00:00`); diaDe(d.getTime()) <= diaDe(ahora); d.setDate(d.getDate() + 1)) {
    const dia = diaDe(d.getTime())
    const m = Array.from({ length: 24 }, (_, h) => {
      const t = new Date(`${dia}T${dos(h)}:30:00`).getTime()
      return t <= ahora && de(t) !== cuenta ? '1' : '0'
    }).join('')
    if (m.includes('1')) out[dia] = m
  }
  return out
}
// (vacía si aún no hay archivo; null si lo hay y no se puede leer, a medio escribir o roto: entonces no se escribe encima,
// que se perdería todo lo apuntado, desde el 1-dic sin límite; la revisión del 28-nov). La de la primera cuenta sigue con lo
// que había en cuota.json, de cuando no se separaban; sin saber la cuenta, es ese mismo archivo
async function rutaCuota($: any, cuenta: string): Promise<string> {
  return `${await carpeta($)}/${cuenta ? `cuota/${cuenta}` : 'cuota'}.json`
}
export async function leeGlobal($: any): Promise<CuotaGlobal | null> {
  const tramos = await leeTramos($)
  if (!tramos) return null
  const cuenta = await cuentaDe($, tramos)
  for (const ruta of [await rutaCuota($, cuenta), ...(cuenta && (tramos[0]?.cuenta ?? cuenta) === cuenta ? [await rutaCuota($, '')] : [])]) {
    try {
      const g = JSON.parse(await $.fs.read(ruta)) as CuotaGlobal
      if (!g || typeof g !== 'object') return null
      const dias = g.dias ?? {}
      const ahora = await $.clock.now()
      const otra = horasDeOtra(tramos, cuenta, Object.keys(dias).sort()[0] ?? diaDe(ahora), ahora)
      return { dias, horas: g.horas ?? {}, ultimo: g.ultimo, ...(Array.isArray(g.fuera) ? { fuera: g.fuera } : {}),
        ...(Object.keys(otra).length ? { otra } : {}) }
    } catch {
      try {
        await $.fs.stat(ruta)
        return null
      } catch {
        // ese no está: el siguiente, si lo hay
      }
    }
  }
  return { dias: {}, horas: {} }
}
// La otra cuenta, si hay más de una: la última que se usó que no es esta, con la última lectura de su semana
export async function leeOtraCuenta($: any): Promise<{ cuenta: string; pct: number; resetsAt?: string } | null> {
  const tramos = (await leeTramos($)) ?? []
  const esta = await cuentaDe($, tramos)
  const cuenta = [...tramos].reverse().find(t => t.cuenta !== esta)?.cuenta
  if (!esta || !cuenta) return null
  for (const ruta of [await rutaCuota($, cuenta), ...(tramos[0]?.cuenta === cuenta ? [await rutaCuota($, '')] : [])]) {
    try {
      const u = (JSON.parse(await $.fs.read(ruta)) as CuotaGlobal).ultimo
      return u ? { cuenta, pct: u.pct, resetsAt: u.resetsAt } : null
    } catch {
      // ese no está: el siguiente, si lo hay
    }
  }
  return null
}
// Todos los días y todas las horas, sin límite desde el 1-dic, para el histórico (hasta el 28-nov, 42 días, y hasta el
// 1-dic, 400: unos 150 bytes por día, unos 55 KB al año), y los días apartados
export async function guardaGlobal($: any, g: CuotaGlobal) {
  const fuera = g.fuera ?? []
  await $.fs.write(await rutaCuota($, await cuentaDe($, (await leeTramos($)) ?? [])), JSON.stringify({
    ultimo: g.ultimo,
    dias: g.dias,
    horas: g.horas,
    ...(fuera.length ? { fuera } : {}),
  }))
}

type DatosSesion = { name?: string; hostSessionId?: string; entrypoint?: string }
// Lo que Claude Code apunta de la sesión en ~/.claude/sessions/<pid>.json (los .key de al lado no se abren): su nombre
// en la app, su id en el escritorio, con el que se abre su enlace, y desde dónde se abrió (claude-desktop, la app); si
// hay varios de la misma sesión, el más reciente. La app lo escribe un momento después de arrancar la sesión
export async function datosSesion($: any): Promise<DatosSesion> {
  const id = await $.session.id()
  const dir = `${await casa($)}/sessions`
  let out: DatosSesion = {}
  let cuando = -1
  try {
    for (const f of await $.fs.list(dir)) {
      if (f.kind !== 'file' || !f.name.endsWith('.json') || f.mtimeMs < cuando) continue
      try {
        const s = JSON.parse(await $.fs.read(`${dir}/${f.name}`)) as DatosSesion & { sessionId?: string }
        if (s.sessionId === id) {
          out = { name: s.name?.trim() || undefined, hostSessionId: s.hostSessionId, entrypoint: s.entrypoint }
          cuando = f.mtimeMs
        }
      } catch {
        // uno a medio escribir
      }
    }
  } catch {
    // sin carpeta de sesiones: otra versión de Claude Code
  }
  return out
}
export const enlaceDe = (hostSessionId?: string) =>
  hostSessionId ? `claude://claude.ai/epitaxy/${hostSessionId}` : undefined
// El id de escritorio de cada sesión abierta, por su id de Claude Code: sirve para abrirla o cerrarla aunque su panel
// sea de antes y su ficha no traiga el enlace (26-oct: «Sesión» no abría las que aún no había recargado)
export async function idsEscritorio($: any): Promise<Map<string, string>> {
  const dir = `${await casa($)}/sessions`
  const out = new Map<string, string>()
  try {
    for (const f of await $.fs.list(dir)) {
      if (f.kind !== 'file' || !f.name.endsWith('.json')) continue
      try {
        const s = JSON.parse(await $.fs.read(`${dir}/${f.name}`)) as { sessionId?: string; hostSessionId?: string }
        if (s.sessionId && s.hostSessionId) out.set(s.sessionId, s.hostSessionId)
      } catch {
        // uno a medio escribir
      }
    }
  } catch {
    // sin carpeta de sesiones
  }
  return out
}

// La carpeta de la sesión: la raíz del repo, su rama, cuántos archivos tiene cambiados sin commit (y cuáles, para «En
// el mismo repo») y la raíz de su worktree principal; sin git, la carpeta
export async function repoDe($: any, dir: string): Promise<{ repo: Repo; cambiados: string[] }> {
  try {
    const top = await $.process.run(['git', '-C', dir, 'rev-parse', '--show-toplevel'])
    if (top.exitCode === 0 && String(top.stdout).trim()) {
      const raiz = String(top.stdout).trim()
      const [rama, st, com] = await Promise.all([
        $.process.run(['git', '-C', raiz, 'branch', '--show-current']),
        $.process.run(['git', '-C', raiz, '-c', 'core.quotePath=false', 'status', '--porcelain']),
        $.process.run(['git', '-C', raiz, 'rev-parse', '--git-common-dir']),
      ])
      const lineas = String(st.stdout).split(/\r?\n/).filter(Boolean)
      // la carpeta .git que comparten todos sus worktrees: relativa a la raíz en el principal («.git»), absoluta en los demás
      const c = com.exitCode === 0 ? String(com.stdout).trim() : ''
      const comun = c ? norm(/^([a-z]:)?[\\/]/i.test(c) ? c : `${raiz}/${c}`) : ''
      return {
        repo: { raiz: norm(raiz), carpeta: nombreDe(raiz), rama: String(rama.stdout).trim() || undefined, sinCommit: lineas.length,
          principal: comun ? comun.replace(/\/\.git$/, '') : undefined },
        cambiados: lineas.map(l => norm(`${raiz}/${(l.slice(3).split(' -> ').pop() ?? '').replace(/^"|"$/g, '')}`)),
      }
    }
  } catch {
    // sin git
  }
  return { repo: { raiz: norm(dir), carpeta: nombreDe(dir) }, cambiados: [] }
}

const partes = (nombre: string) => nombre.split(/\s+[-–—]\s+/)
// El rótulo sin el M-xx de delante, que ya dice el dibujo («M-02 PDF» → PDF; it-11: «M-02 · M-02 PDF»)
export const sinTag = (rotulo: string) => rotulo.replace(/^M-\d+\s+(?=\S)/i, '')
// El rótulo es lo de delante del guion («PDF - Informe…» → PDF). Sin nombre propio, Claude Code llama a la
// sesión como su carpeta con un sufijo («mi-web-3», «mi-web-8a»): cuenta como la carpeta
// Sin guion («Not-02 Notas del proyecto»), el rótulo es la primera palabra y el resto va debajo, sin repetirse
// (28-oct: salía «Evil · Not-02 Notas del proyecto…» y, debajo, «Not-02 Notas del proyecto»)
// Con la dimensión por repo o por rama (ajustes.ts), el nombre entero (29-oct: lo de poner un principio a los nombres
// es una costumbre que no todos tienen)
export function rotuloDe(nombre: string, raiz: string): string {
  const area = partes(nombre)[0]?.trim() || nombre
  if (!area || area.replace(/-[0-9a-f]{1,8}$/i, '') === raiz) return raiz
  if (!porNombre()) return sinTag(nombre.trim())
  const r = sinTag(area)
  return partes(nombre).length > 1 ? r : r.split(/\s+/)[0] ?? r
}
// Lo que va detrás del rótulo: el nombre de la sesión sin su área (o sin su primera palabra); si no hay nada más, nada.
// Con la dimensión por repo o por rama, el nombre entero, que arriba solo va el personaje
export function restoDe(f: Ficha): string {
  if (f.propio || !porNombre()) return f.nombre
  const p = partes(f.nombre)
  return p.length > 1 ? p.slice(1).join(' - ') : sinTag(f.nombre.trim()).split(/\s+/).slice(1).join(' ')
}
// Cómo se nombra una sesión al copiarla: el personaje con su rótulo y el resto del nombre; con el nombre entero de
// rótulo, el personaje y el nombre, sin repetirlo
export const nombreCompleto = (f: Ficha) =>
  (porNombre() ? [conRotulo(f), restoDe(f)] : [nombreTag(f.tag), f.nombre || f.rotulo]).filter(Boolean).join(' · ')

// La sesión a la que espera una bloqueada: por su id; las fichas de antes del 5-nov, por su personaje, que entonces no se
// repetía entre las abiertas
export const esperaA = (e: Ficha['espera'], f: Ficha) => !!e && (e.deId ? e.deId === f.id : e.de === f.tag)
