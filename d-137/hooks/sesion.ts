// Lo de toda la sesión, sacado de sus transcripciones, para el bloque de 3 × 3 de la ficha de Marty (28-oct):
// cuándo empezó, sus ratos de trabajo y lo que gastó cada uno, y los archivos que ha tocado. Un rato va desde que le
// escribes (o le llega un aviso que la pone a trabajar) hasta su última respuesta del turno, y se corta mientras te
// pregunta y espera tu respuesta. Una sesión que sigue de otra (la app la vuelve a abrir con otro id, desde el resumen
// de la anterior) trae también lo de aquella: ese resumen dice dónde está su transcripción
import type { Entrega, ResumenSesion } from '../types'
import { SKILLS } from './atajos'
import { diaDe, norm } from './fichas'
import { usoDe } from './tokens'

export type Tramo = { desde: number; hasta: number; tok: number; peso: number }
// `fondo`, si se lanzó en segundo plano: entonces `hasta` es cuando acabó de verdad, que lo dice su aviso (`acabada`)
export type Orden = { id: string; desde: number; hasta: number; texto: string; cwd: string; fondo?: boolean; acabada?: boolean }
// Lo de cada subagente, de su transcripción (28-oct: el bloque de Trabajador, lo de Marty pero de los agentes):
// cuándo empezó y acabó, y sus tokens y lo que pesan en dólares
export type Agente = { desde: number; hasta: number; tok: number; peso: number }
// `editados`, cada archivo con la primera vez que se tocó; `dias`, los tokens y lo que pesa cada día; `fin`, su última
// línea, y `titulo`, el nombre que le pusiste o, si no, el que le puso la app (para el histórico, historico.ts). `escritos`, lo que
// escribió con sus herramientas y no falló, con su nombre tal cual y la última vez; `abiertas`, las preguntas sin contestar; y
// `doc`, cuándo se llamó a Doc por última vez (desde la 1.7.0, para el cierre y la sesión maestra)
export type Analisis = {
  inicio: number | null; tok: number; peso: number; tramos: Tramo[]; editados: Record<string, number>; ordenes: Orden[];
  agentes: Agente[]; fallidos: number; preguntas: Preguntas; dias: Record<string, { tok: number; peso: number }>;
  fin: number | null; titulo: string; entregas: Entrega[]
  escritos: Record<string, { t: number; nombre: string }>; abiertas: Abierta[]; doc: number | null
}
// Lo entregado (28-nov: «abierto, todo lo entregado de esa sesión»): lo que escribe, lo que te manda y lo que te da
// en el chat para abrir con «Run» (explorer.exe "<ruta>", solo archivos), cada uno con la última vez; sin lo suyo de
// Claude Code (sus transcripciones) ni lo que escribe en su temporal sin mandártelo. Lo mismo que apunta el mod al
// momento (register.tsx), para lo de antes de reiniciar la app
export function entregaDe(ruta: string, tipo: Entrega['tipo'], cwd = ''): string | null {
  const r = ruta.trim()
  if (!r) return null
  const entera = /^[a-z]:[\\/]|^[\\/]/i.test(r) || !cwd ? r : `${cwd.replace(/[\\/]+$/, '')}\\${r}`
  const n = norm(entera)
  if (n.includes('/.claude/projects/') || (tipo === 'creado' && n.includes('/scratchpad/'))) return null
  if (tipo === 'chat' && !/\.[a-z0-9]{1,8}$/i.test(n)) return null
  return entera
}
export const RUN = /explorer\.exe\s+(?:\/select,)?"([^"\r\n]+)"/gi
// Las preguntas que te ha hecho (28-oct: el bloque de Decisión): cuándo llegó cada una y, de las que contestaste,
// cuántas con la recomendada, cuántas con lo tuyo («Otra») y cuántas desde el panel
export type Preguntas = { cuando: number[]; contestadas: number; rec: number; otra: number; panel: number }
type Pregunta = { titulo: string; recomendada: number }
// La opción que dice una letra: a → 0 … z → 25, aa → 26 (como las de letra(), en comun)
const indiceDe = (l: string) => (l.length === 1 ? l.charCodeAt(0) - 97 : (l.charCodeAt(0) - 96) * 26 + l.charCodeAt(1) - 97)
// Cómo contesta un mensaje a la pregunta que va en el sitio `i` de las que tiene pendientes: con la recomendada, con otra
// opción, con lo suyo, o no la nombra. El número, suelto: ni «f2: …» ni «11a» cuentan como la 2 o la 1
function respuestaA(texto: string, i: number, p: Pregunta): 'rec' | 'opcion' | 'suya' | null {
  if (texto.includes('todo lo recomendado')) return 'rec'
  const op = new RegExp(`(?<![\\w])${i + 1}([a-z]{1,2})(?![\\w])`).exec(texto)
  if (op) return indiceDe(op[1] ?? '') === p.recomendada ? 'rec' : 'opcion'
  return new RegExp(`(?<![\\w])${i + 1}\\s*:\\s*\\S`).test(texto) ? 'suya' : null
}
// Las preguntas que nadie ha contestado con su código, para el cierre: cada una, con lo que se escribió después, que puede ser
// la respuesta en otras palabras (eso lo decide Doc). Pedir el cierre no contesta nada: «cierra la sesión», o la skill
export type Abierta = { titulo: string; cuando: number; despues: string[] }
const pideCierre = (texto: string) => /cierr[ae]|cerra|terminamos|acabamos/i.test(texto) &&
  texto.replace(/usa la skill \S+|<command-[a-z]+>[^<]*<\/command-[a-z]+>|\/\S+/gi, ' ')
    .replace(/(vamos a |ya |vale|ok|venga|por favor|gracias)|(cierra|cerrar?|cerramos|cierre|terminamos|acabamos)( la| esta)?( sesi[oó]n)?/gi, ' ')
    .split(/[^\p{L}\p{N}]+/u).filter(p => p.length > 1).length < 3
// Un sí a todo lo que se acaba de preguntar («sí», «vale, adelante»)
const AFIRMA = /^\W*(?:s[ií]|ok(?:ay)?|vale|adelante|hazlo|dale|de acuerdo|perfecto|todo|aplica(?:lo)?|venga|genial|correcto)(?![\p{L}])/iu
export function sinContestar(lotes: { t: number; decs: Pregunta[] }[], respuestas: { t: number; texto: string }[]): Abierta[] {
  const abiertas = new Map<string, Abierta>()
  const todo = [...lotes.map(x => ({ t: x.t, decs: x.decs as Pregunta[] | null, texto: '' })),
    ...respuestas.map(x => ({ t: x.t, decs: null, texto: x.texto }))].sort((a, b) => a.t - b.t)
  let ultimas: Pregunta[] = []
  for (const e of todo) {
    if (e.decs) {
      for (const p of e.decs) if (p.titulo && !abiertas.has(p.titulo)) abiertas.set(p.titulo, { titulo: p.titulo, cuando: e.t, despues: [] })
      ultimas = e.decs
      continue
    }
    const texto = e.texto.toLowerCase()
    const cierra = pideCierre(texto)
    const aTodo = !cierra && AFIRMA.test(texto) && texto.split(/\s+/).length <= 8
    ultimas.forEach((p, i) => {
      if (aTodo || respuestaA(texto, i, p)) abiertas.delete(p.titulo)
    })
    // (con solo códigos, «1a 3b», no dice nada de las que no nombra)
    if (!texto.trim() || cierra || /^(?:\s*\d+\s?[a-z]{1,2}(?![\p{L}])[\s,.;y]*)+$/u.test(texto)) continue
    for (const a of abiertas.values()) if (a.despues.length < 2) a.despues.push(e.texto.trim().replace(/\s+/g, ' ').slice(0, 200))
  }
  return [...abiertas.values()]
}
// Cada pregunta, una vez: las que se vuelven a mandar sin contestar no cuentan otra vez. Tu respuesta es tu siguiente
// mensaje: «todo lo recomendado», o sus códigos («1a 2b», «2: lo mío»), en el chat o desde el panel; las que no nombra
// siguen sin contestar
export function preguntasDe(lotes: { t: number; decs: Pregunta[] }[], respuestas: { t: number; texto: string }[]): Preguntas {
  const out: Preguntas = { cuando: [], contestadas: 0, rec: 0, otra: 0, panel: 0 }
  const todo = [...lotes.map(x => ({ t: x.t, decs: x.decs, texto: null as string | null })),
    ...respuestas.map(x => ({ t: x.t, decs: null as Pregunta[] | null, texto: x.texto }))].sort((a, b) => a.t - b.t)
  let pend: Pregunta[] = []
  for (const e of todo) {
    if (e.decs) {
      for (const p of e.decs) if (!pend.some(x => x.titulo === p.titulo)) out.cuando.push(e.t)
      pend = e.decs
      continue
    }
    const texto = (e.texto ?? '').toLowerCase()
    if (!pend.length || !texto) continue
    const panel = texto.includes('respuesta desde el panel')
    pend = pend.filter((p, i) => {
      const como = respuestaA(texto, i, p)
      if (!como) return true
      out.contestadas += 1
      if (como === 'rec') out.rec += 1
      else if (como === 'suya') out.otra += 1
      if (panel) out.panel += 1
      return false
    })
  }
  return out
}

// Las herramientas que esperan tu respuesta: el rato se corta mientras tanto
const ESPERAN = ['AskUserQuestion', 'ExitPlanMode']
// Lo más que se está sin escribir nada en mitad de un rato de trabajo (una orden larga llega a 10 min; un subagente
// escribe en lo suyo, que también cuenta)
const HUECO = 15 * 60000
const EDITAN = ['Write', 'Edit', 'MultiEdit', 'NotebookEdit']
const ORDENES = ['Bash', 'PowerShell']

type Linea = {
  type?: string; subtype?: string; uuid?: string; timestamp?: string; isSidechain?: boolean; isMeta?: boolean
  isCompactSummary?: boolean; turnPosition?: unknown; turnOrigin?: string; cwd?: string; requestId?: string
  customTitle?: string; aiTitle?: string
  message?: { id?: string; model?: string; usage?: Record<string, unknown>; content?: unknown }
}
type Bloque = {
  type?: string; id?: string; name?: string; input?: Record<string, unknown>; tool_use_id?: string; text?: string; is_error?: boolean
}

// Una ruta de la transcripción, entera (las relativas, desde la carpeta en la que estaba), sin «.» ni «..» (si no, la
// misma carpeta cuenta dos veces) y como las demás del mod. En Windows, las órdenes de Bash corren en Git Bash, que escribe
// «/c/Proyectos» por «C:\Proyectos» (1.7.0: lo que cambiaba una orden con rutas así no se veía)
export const deBash = (r: string) => r.replace(/^\/([a-z])(?=\/|$)/i, '$1:')
export function entera(ruta: string, cwd = ''): string {
  const r = deBash(ruta)
  const p = norm(/^[a-z]:[\\/]|^[\\/]/i.test(r) || !cwd ? r : `${cwd.replace(/[\\/]+$/, '')}/${r}`)
  if (!/(^|\/)\.\.?(\/|$)/.test(p)) return p
  const out: string[] = []
  for (const s of p.split('/')) {
    if (s === '..' && out.length > 1) out.pop()
    else if (s !== '.' && s !== '..') out.push(s)
  }
  return out.join('/')
}

// Las sesiones de las que sigue esta: su resumen (el de la compactación) dice dónde está la transcripción de antes
export function anterioresDe(texto: string, id: string): string[] {
  const ids = new Set<string>()
  for (const l of texto.split('\n')) {
    if (!l.includes('"isCompactSummary":true')) continue
    for (const m of l.matchAll(/full transcript at:[^"\n]*?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.jsonl/gi)) {
      const otro = (m[1] ?? '').toLowerCase()
      if (otro && otro !== id.toLowerCase()) ids.add(otro)
    }
  }
  return [...ids]
}

// Todo de una pasada: las principales (la suya y las de antes) dicen los ratos; con los subagentes, los tokens, lo
// escrito y las órdenes. Las líneas copiadas de la sesión de antes cuentan una vez (llevan su mismo uuid)
export function analiza(textos: { texto: string; principal: boolean }[]): Analisis {
  const vistas = new Set<string>()
  // cada respuesta, con el subagente que la dio (su número en `agentes`; -1, la sesión)
  const usos = new Map<string, { t: number; n: number; peso: number; ag: number }>()
  const eventos: { t: number; k: 'inicio' | 'algo' | 'fin' | 'espera' | 'vuelve' | 'sub' }[] = []
  const pendientes = new Set<string>()
  const editados: Record<string, number> = {}
  const edita = (r: string, t: number) => {
    editados[r] = Math.min(editados[r] ?? t, t)
  }
  const escritas: { ruta: string; nombre: string; t: number; uso?: string }[] = []
  let doc: number | null = null
  const ordenes = new Map<string, Orden>()
  const agentes: Agente[] = []
  // las llamadas a un agente y las que acabaron mal (con error o, en segundo plano, con su aviso de «failed»)
  const llamadas = new Set<string>()
  const mal = new Set<string>()
  // las preguntas que manda con «progreso» y tus mensajes, para preguntasDe
  const lotes: { t: number; decs: Pregunta[] }[] = []
  const respuestas: { t: number; texto: string }[] = []
  let inicio: number | null = null
  let fin: number | null = null
  let titulo = ''
  let tituloApp = ''
  // (con la llamada que lo hizo: si su resultado fue un error, no cuenta; se mira al final, cuando ya se sabe)
  const candidatas: { ruta: string; tipo: Entrega['tipo']; cuando: number; uso?: string }[] = []
  const entrega = (ruta: string, tipo: Entrega['tipo'], t: number, cwd?: string, uso?: string) => {
    const r = entregaDe(ruta, tipo, cwd)
    if (r) candidatas.push({ ruta: r, tipo, cuando: t, ...(uso ? { uso } : {}) })
  }
  for (const { texto, principal } of textos) {
    // sin marcas de turno (un Claude Code de antes), un turno empieza con cada mensaje que no es un resultado
    const conTurnos = texto.includes('"turnPosition"')
    // un subagente: su transcripción entera es la suya
    const ag: Agente | null = principal ? null : { desde: Infinity, hasta: -Infinity, tok: 0, peso: 0 }
    for (const l of texto.split('\n')) {
      if (!l.startsWith('{') || l.startsWith('{"type":"api-request') || l.startsWith('{"type":"file-history')) continue
      let x: Linea
      try {
        x = JSON.parse(l) as Linea
      } catch {
        // una línea a medio escribir: la última, mientras trabaja
        continue
      }
      // el nombre va en su propia línea, sin hora; con la sesión viva lo da la app, y este es para las que ya no lo están
      if (principal && x.customTitle) titulo = x.customTitle
      if (principal && x.aiTitle) tituloApp = x.aiTitle
      const t = Date.parse(x.timestamp ?? '')
      if (!Number.isFinite(t)) continue
      if (x.uuid) {
        if (vistas.has(x.uuid)) continue
        vistas.add(x.uuid)
      }
      const suya = principal && x.isSidechain !== true
      if (suya && (inicio === null || t < inicio)) inicio = t
      if (suya && (fin === null || t > fin)) fin = t
      if (ag) {
        ag.desde = Math.min(ag.desde, t)
        ag.hasta = Math.max(ag.hasta, t)
      }
      const bloques = Array.isArray(x.message?.content) ? (x.message?.content as Bloque[]) : []
      if (x.type === 'assistant') {
        const u = x.message?.usage
        if (u) {
          const clave = `${x.message?.id ?? ''}:${x.requestId ?? ''}`
          const r = usoDe(u, x.message?.model ?? '')
          const antes = usos.get(clave)
          if (!antes || r.n > antes.n) usos.set(clave, { t: antes?.t ?? t, ...r, ag: antes?.ag ?? (ag ? agentes.length : -1) })
        }
        // lo de un subagente alarga el rato de la sesión que lo espera, pero no abre uno; y va antes de la pregunta que
        // corta el rato, si la hay (si no, abriría otro, vacío)
        eventos.push({ t, k: suya ? 'algo' : 'sub' })
        for (const b of bloques) {
          if (suya && b.type === 'text' && b.text) {
            for (const m of b.text.matchAll(RUN)) entrega(m[1] ?? '', 'chat', t)
          }
          if (b.type !== 'tool_use' || !b.name) continue
          const ent = b.input ?? {}
          if (EDITAN.includes(b.name)) {
            const r = String(ent.file_path ?? ent.notebook_path ?? '')
            if (r) edita(entera(r, x.cwd), t)
            if (r) escritas.push({ ruta: entera(r, x.cwd), nombre: r, t, ...(b.id ? { uso: b.id } : {}) })
            if (suya && b.name === 'Write' && r) entrega(r, 'creado', t, x.cwd, b.id)
          } else if (b.name === 'SendUserFile' && Array.isArray(ent.files)) {
            for (const f of ent.files) {
              edita(entera(String(f), x.cwd), t)
              if (suya) entrega(String(f), 'enviado', t, x.cwd, b.id)
            }
          } else if (ORDENES.includes(b.name) && b.id) {
            ordenes.set(b.id, { id: b.id, desde: t, hasta: t, texto: String(ent.command ?? ''), cwd: x.cwd ?? '',
              ...(ent.run_in_background === true ? { fondo: true } : {}) })
          } else if ((b.name === 'Agent' || b.name === 'Task') && b.id) llamadas.add(b.id)
          else if (suya && b.name === 'Skill' && ent.skill === SKILLS.doc.nombre) doc = Math.max(doc ?? 0, t)
          else if (suya && b.name.endsWith('__progreso') && Array.isArray(ent.decisiones)) {
            lotes.push({ t, decs: (ent.decisiones as { titulo?: unknown; recomendada?: unknown }[]).map(x => ({
              titulo: String(x.titulo ?? ''), recomendada: typeof x.recomendada === 'number' ? x.recomendada : 0,
            })) })
          }
          if (suya && b.id && ESPERAN.includes(b.name)) {
            pendientes.add(b.id)
            eventos.push({ t, k: 'espera' })
          }
        }
      } else if (x.type === 'user') {
        const resultados = bloques.filter(b => b.type === 'tool_result')
        for (const b of resultados) {
          const o = b.tool_use_id ? ordenes.get(b.tool_use_id) : undefined
          if (o) o.hasta = Math.max(o.hasta, t)
          if (suya && b.tool_use_id && pendientes.delete(b.tool_use_id)) eventos.push({ t, k: 'vuelve' })
          if (b.tool_use_id && b.is_error) mal.add(b.tool_use_id)
        }
        if (!suya) continue
        // el aviso de que acabó algo en segundo plano: si fue mal, cuenta como fallido (si era un agente); y si era una orden,
        // hasta ahí llega lo que pudo cambiar
        const aviso = typeof x.message?.content === 'string' ? x.message.content : ''
        if (aviso.includes('<task-notification>')) {
          const id = /<tool-use-id>([^<]+)<\/tool-use-id>/.exec(aviso)?.[1] ?? ''
          if (id && /<status>failed<\/status>/.test(aviso)) mal.add(id)
          const o = ordenes.get(id)
          if (o) {
            o.hasta = Math.max(o.hasta, t)
            o.acabada = true
          }
        }
        // la skill de Doc, escrita como una orden
        if (aviso.includes(`<command-name>/${SKILLS.doc.nombre}</command-name>`)) doc = Math.max(doc ?? 0, t)
        // con marcas, cualquiera: también el mensaje de otra sesión, que va como interno (isMeta)
        const empieza = conTurnos ? !!x.turnPosition : !resultados.length && !x.isMeta && !x.isCompactSummary
        if (empieza) eventos.push({ t, k: 'inicio' })
        else if (resultados.length) eventos.push({ t, k: 'algo' })
        // tu mensaje (o lo que mandas desde el panel), por si contesta a sus preguntas; los de otra sesión o los avisos, no
        const escrito = typeof x.message?.content === 'string' ? x.message.content
          : bloques.filter(b => b.type === 'text').map(b => b.text ?? '').join('\n')
        if (empieza && escrito && !x.isCompactSummary &&
          (!x.turnOrigin || x.turnOrigin === 'human' || escrito.includes('Respuesta desde el panel'))) {
          respuestas.push({ t, texto: escrito.slice(0, 2000) })
        }
      } else if (suya && x.type === 'system' && x.subtype === 'stop_hook_summary') {
        eventos.push({ t, k: 'fin' })
      }
    }
    if (ag && Number.isFinite(ag.desde)) agentes.push(ag)
  }
  eventos.sort((a, b) => a.t - b.t)
  const tramos: Tramo[] = []
  let desde = -1
  let ult = -1
  const cierra = () => {
    if (desde >= 0) tramos.push({ desde, hasta: ult, tok: 0, peso: 0 })
    desde = -1
  }
  for (const e of eventos) {
    if (e.k === 'inicio') {
      cierra()
      desde = e.t
      ult = e.t
      continue
    }
    if (e.k === 'vuelve') {
      if (desde < 0) {
        desde = e.t
        ult = e.t
      }
      continue
    }
    // tras más de un cuarto de hora sin nada, el rato de antes acabó en lo último que hizo: lo de después es otro
    // (28-oct: en DOC-03, lo que hacía sola con días de pausa por medio salía como un rato de 88 h)
    if (desde >= 0 && e.t - ult > HUECO) cierra()
    if (e.k === 'espera' || e.k === 'fin') {
      if (desde >= 0) ult = Math.max(ult, e.t)
      cierra()
    } else if (e.k === 'algo') {
      // lo que hace sola, sin mensaje tuyo delante (el aviso de una tarea en segundo plano), también es un rato
      if (desde < 0) {
        desde = e.t
        ult = e.t
      } else ult = Math.max(ult, e.t)
    } else if (desde >= 0) ult = Math.max(ult, e.t)
  }
  cierra()
  // cada respuesta, a su rato (la de un subagente, al de la sesión que lo lanzó; la de uno en segundo plano mientras la
  // sesión no trabaja, a ninguno)
  let tok = 0
  let peso = 0
  const dias: Analisis['dias'] = {}
  for (const u of usos.values()) {
    tok += u.n
    peso += u.peso
    const dia = dias[diaDe(u.t)] ?? (dias[diaDe(u.t)] = { tok: 0, peso: 0 })
    dia.tok += u.n
    dia.peso += u.peso
    const de = agentes[u.ag]
    if (de) {
      de.tok += u.n
      de.peso += u.peso
    }
    let lo = 0
    let hi = tramos.length - 1
    while (lo <= hi) {
      const m = (lo + hi) >> 1
      const tr = tramos[m] as Tramo
      if (u.t < tr.desde) hi = m - 1
      else if (u.t > tr.hasta) lo = m + 1
      else {
        tr.tok += u.n
        tr.peso += u.peso
        break
      }
    }
  }
  // lo entregado: cada archivo una vez, con su última vez, sin lo que falló (la revisión del 28-nov)
  const entregas = new Map<string, Entrega>()
  for (const c of candidatas) {
    if (c.uso && mal.has(c.uso)) continue
    const k = norm(c.ruta)
    const ya = entregas.get(k)
    if (!ya || (ya.cuando ?? 0) <= c.cuando) entregas.set(k, { ruta: c.ruta, tipo: c.tipo, cuando: c.cuando })
  }
  const escritos: Analisis['escritos'] = {}
  for (const c of escritas) if (!c.uso || !mal.has(c.uso)) escritos[c.ruta] = { t: Math.max(escritos[c.ruta]?.t ?? 0, c.t), nombre: c.nombre }
  return {
    inicio, tok, peso, tramos, editados, ordenes: [...ordenes.values()], agentes,
    fallidos: [...mal].filter(id => llamadas.has(id)).length, preguntas: preguntasDe(lotes, respuestas),
    dias, fin, titulo: titulo || tituloApp, entregas: [...entregas.values()].sort((a, b) => (a.cuando ?? 0) - (b.cuando ?? 0)),
    escritos, abiertas: sinContestar(lotes, respuestas), doc,
  }
}

// Lo que se guarda en el registro: lo de los ratos, ya sumado (el coste del rato que más gastó sale del coste de la
// sesión, repartido por lo que pesa cada rato: Claude Code da el coste sumado, no por turno)
export function resumenDe(a: Analisis, archivos: number, empezo?: number): ResumenSesion {
  const dura = (tr: { desde: number; hasta: number }) => Math.max(0, tr.hasta - tr.desde)
  const inicio = Math.min(a.inicio ?? Infinity, typeof empezo === 'number' && empezo > 0 ? empezo : Infinity)
  return {
    inicio: Number.isFinite(inicio) ? inicio : 0,
    activa: a.tramos.reduce((s, tr) => s + dura(tr), 0),
    maxT: Math.max(0, ...a.tramos.map(dura)),
    maxTok: Math.max(0, ...a.tramos.map(tr => tr.tok)),
    maxPeso: Math.max(0, ...a.tramos.map(tr => tr.peso)),
    peso: a.peso,
    tok: a.tok,
    archivos,
    // los subagentes, para el bloque de Trabajador: cuántos, lo que tardaron y gastaron, y los que acabaron mal
    agentes: {
      n: a.agentes.length,
      tiempo: a.agentes.reduce((s, x) => s + dura(x), 0),
      maxT: Math.max(0, ...a.agentes.map(dura)),
      tok: a.agentes.reduce((s, x) => s + x.tok, 0),
      maxTok: Math.max(0, ...a.agentes.map(x => x.tok)),
      peso: a.agentes.reduce((s, x) => s + x.peso, 0),
      maxPeso: Math.max(0, ...a.agentes.map(x => x.peso)),
      fallidos: a.fallidos,
    },
    // y las preguntas que te ha hecho, para el bloque de Decisión
    preguntas: a.preguntas,
  }
}

// Las variables que pone una orden (S="C:/…"; $d = '…'), sustituidas en un trozo suyo
function conVariables(orden: string): (s: string) => string {
  const vars = new Map<string, string>()
  for (const m of orden.matchAll(/(?:^|[\s;&|(])\$?([A-Za-z_]\w*)\s*=\s*(?:"([^"\r\n]*)"|'([^'\r\n]*)')/g)) {
    vars.set((m[1] ?? '').toLowerCase(), m[2] ?? m[3] ?? '')
  }
  return s => s.replace(/\$\{?([A-Za-z_]\w*)\}?/g, (todo, n: string) => vars.get(n.toLowerCase()) ?? todo)
}
// Las rutas que nombra una orden, enteras: entre comillas o sueltas con su barra, con las variables que ella misma
// pone ya sustituidas. Las que siguen con una variable, un comodín o un enlace, fuera
export function rutasDe(orden: string, cwd: string): string[] {
  const sust = conVariables(orden)
  const out = new Set<string>()
  const toma = (s: string) => {
    const r = sust(s).trim()
    if (!r || /[$*?<>|]/.test(r) || /^[a-z]+:\/\//i.test(r) || !/[\\/]/.test(r) || /[\r\n]/.test(r)) return
    out.add(entera(r, cwd))
  }
  for (const m of orden.matchAll(/"([^"\r\n]{2,})"|'([^'\r\n]{2,})'/g)) toma(m[1] ?? m[2] ?? '')
  const suelta = orden.replace(/"[^"\r\n]*"|'[^'\r\n]*'/g, ' ')
  // (con tildes y con lo que va pegado a una flecha: «>datos/año.csv»)
  for (const m of suelta.matchAll(/(?:^|[\s=>])((?:[A-Za-z]:)?[\\/]?(?:[\p{L}\p{N}_.+@~-]+[\\/])+[\p{L}\p{N}_.+@~-]*)/gu)) toma(m[1] ?? '')
  return [...out]
}

// Una orden, en sus órdenes sueltas y cada una en sus palabras, con las comillas quitadas y sin lo de dentro de un guion que lleve
// (un heredoc), que no son órdenes suyas
function sueltas(orden: string): string[][] {
  const texto = conVariables(orden)(orden.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2(?=\s|$)/g, ' $3\n'))
  const out: string[][] = [[]]
  let palabra: string | null = null
  let comilla = ''
  const acaba = (orden: boolean) => {
    if (palabra !== null) out[out.length - 1]?.push(palabra)
    palabra = null
    if (orden && out[out.length - 1]?.length) out.push([])
  }
  for (const c of texto) {
    if (comilla) {
      if (c === comilla) comilla = ''
      else palabra = `${palabra ?? ''}${c}`
    } else if (c === '"' || c === "'") {
      comilla = c
      palabra ??= ''
    } else if (/[\n;&|(){}]/.test(c)) acaba(true)
    else if (/\s/.test(c)) acaba(false)
    else palabra = `${palabra ?? ''}${c}`
  }
  acaba(true)
  return out.filter(x => x.length)
}
// Lo que quita o mueve una orden: lo que va detrás de sus rm, mv, Remove-Item…, cada ruta entera, desde la carpeta en la que esté
// (sigue sus cd). Hasta la 1.6.0 bastaba con que en ella saliera la palabra «del»
const BORRA = /^(?:rm|rmdir|del|erase|unlink|ri|remove-item)$/
const MUEVE = /^(?:mv|move|ren|rename|mi|move-item|rni|rename-item)$/
const CON_VALOR = /^-(?:erroraction|ea|filter|include|exclude|destination|newname|warningaction)$/i
export function quitadosDe(orden: string, cwd: string): string[] {
  if (!/(?:^|[^\p{L}])(?:rm|rmdir|del|erase|unlink|ri|mv|move|ren|rename|mi|rni|(?:remove|move|rename)-item)\s/iu.test(orden)) return []
  const out = new Set<string>()
  let dir = cwd
  for (const p of sueltas(orden)) {
    while (p.length && /^(?:sudo|\w+=.*)$/.test(p[0] ?? '')) p.shift()
    let verbo = (p.shift() ?? '').toLowerCase()
    let en = dir
    if (verbo === 'git') {
      if (p[0] === '-C') en = entera(p.splice(0, 2)[1] ?? '', dir)
      verbo = p.shift() ?? ''
    }
    const args: string[] = []
    for (let i = 0; i < p.length; i += 1) {
      const a = p[i] ?? ''
      if (CON_VALOR.test(a)) i += 1
      else if (!/^-|^\/[a-z]$|[<>]/i.test(a)) args.push(a)
    }
    if (/^(?:cd|pushd|set-location|push-location)$/.test(verbo) && args[0]) dir = entera(args[0], dir)
    const quita = BORRA.test(verbo) ? args : MUEVE.test(verbo) ? (p.some(a => /^-(?:destination|newname)$/i.test(a)) ? args : args.slice(0, -1)) : []
    for (const a of quita) if (!/[$*?<>|]/.test(a) && a.length > 1) out.add(entera(a, en))
  }
  return [...out]
}
// Los scripts del proyecto: lo que escriben suele ir al lado, en una carpeta hermana de la suya
const SCRIPT = /\.(c?js|mjs|ts|py|ps1|cmd|bat|sh)$/i
const SALTA = /^(node_modules|\.git|file-history|\$recycle\.bin|__pycache__)$/i
type Entrada = { name: string; kind: string; mtimeMs?: number }

// Los archivos que ha tocado, en `ya`, cada uno con cuándo: los que escribe con sus herramientas o te manda, y los que
// crean, cambian, mueven o borran sus órdenes (un script que hace recortes o páginas): de cada orden acabada y aún sin
// mirar, las rutas que nombra y, en sus carpetas, lo cambiado mientras corría. Cada archivo cuenta una vez, le haga lo
// que le haga. Lo de Claude Code (`casa`: sus transcripciones, sus copias, las fichas del mod), en las órdenes no cuenta:
// cambia solo, mientras corren. Como mucho `tope` entradas por vuelta. Para el cierre (rastro.ts), además: el nombre de cada
// uno como está en el disco (`nombres`) y la carpeta donde corrió cada orden, aunque no la nombre (`conCwd`)
export async function tocados($: any, a: Analisis, hechas: Set<string>, ya: Map<string, number>, ahora: number, casa = '',
  o: { tope?: number; nombres?: Map<string, string>; conCwd?: boolean } = {}): Promise<void> {
  const toca = (r: string, t: number) => ya.set(r, Math.min(ya.get(r) ?? t, t))
  for (const [r, t] of Object.entries(a.editados)) toca(r, t)
  // una en segundo plano, cuando ha acabado, que hasta entonces sigue escribiendo; si su aviso no llega nunca, a las doce horas
  const acabada = (x: Orden) => (x.fondo ? !!x.acabada || ahora - x.desde > 12 * 3600000 : x.hasta > x.desde || ahora - x.desde > 3600000)
  const nuevas = a.ordenes.filter(x => !hechas.has(x.id) && (acabada(x) || !!o.conCwd))
  if (!nuevas.length) return
  type Ventana = readonly [number, number]
  const dentroDe = (ventanas: Ventana[]) => (t?: number) => typeof t === 'number' && ventanas.some(([i, f]) => t >= i && t <= f)
  const estado = async (r: string): Promise<{ kind: string; mtimeMs: number } | null> => {
    try {
      return (await $.fs.stat(r)) as { kind: string; mtimeMs: number }
    } catch {
      return null
    }
  }
  const padre = (r: string) => r.replace(/\/[^/]*$/, '')
  const suyo = (r: string) => !!casa && (r === casa || r.startsWith(`${casa}/`))
  // cada carpeta, con las horas de las órdenes que la tocan: lo que cambió allí mientras corría otra no es suyo
  const dirs = new Map<string, { nivel: number; ventanas: Ventana[] }>()
  // una carpeta se recorre por dentro solo si no es la raíz de un disco ni la de la persona (c:/users/<nombre>)
  const mira = (d: string, nivel: number, v: Ventana) => {
    if (!d || suyo(d) || d.split('/').length < (nivel ? 3 : 2)) return
    if (nivel && /^[a-z]:\/users\/[^/]+$/.test(d)) return
    const x = dirs.get(d)
    if (x) {
      x.nivel = Math.max(nivel, x.nivel)
      x.ventanas.push(v)
    } else dirs.set(d, { nivel, ventanas: [v] })
  }
  for (const x of nuevas) {
    hechas.add(x.id)
    // una que borra o mueve algo: lo que ya no está cuenta como tocado
    for (const r of quitadosDe(x.texto, x.cwd)) if (!suyo(r) && !(await estado(r)) && (await estado(padre(r)))?.kind === 'dir') toca(r, x.desde)
    const raiz = norm(x.cwd)
    const v: Ventana = [x.desde - 2000, x.hasta + 2000]
    if (o.conCwd) mira(raiz, 3, v)
    for (const r of rutasDe(x.texto, x.cwd)) {
      if (suyo(r)) continue
      const st = await estado(r)
      if (!st) continue
      if (st.kind === 'dir') mira(r, 2, v)
      else if (st.kind === 'file') {
        if (dentroDe([v])(st.mtimeMs)) toca(r, st.mtimeMs)
        mira(padre(r), 0, v)
        const abuelo = padre(padre(r))
        if (SCRIPT.test(r) && raiz && abuelo.startsWith(raiz)) mira(abuelo, 3, v)
      }
    }
  }
  let quedan = o.tope ?? 4000
  const recorre = async (dir: string, nivel: number, dentro: (t?: number) => boolean) => {
    if (quedan <= 0) return
    let lista: Entrada[] = []
    try {
      lista = (await $.fs.list(dir)) as Entrada[]
    } catch {
      return
    }
    quedan -= lista.length
    for (const f of lista) {
      const r = norm(`${dir}/${f.name}`)
      if (suyo(r)) continue
      if (f.kind === 'file' && dentro(f.mtimeMs)) {
        toca(r, f.mtimeMs as number)
        o.nombres?.set(r, f.name)
      } else if (f.kind === 'dir' && nivel > 0 && !SALTA.test(f.name)) await recorre(r, nivel - 1, dentro)
    }
  }
  for (const [dir, x] of dirs) await recorre(dir, x.nivel, dentroDe(x.ventanas))
}
