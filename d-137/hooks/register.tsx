// D-137: el panel de las sesiones de Claude de este PC (desde el 22-oct-2026; rediseñado en las iteraciones 1 a 10
// de Diseno-Panel, el 23 al 26-oct). Cada sesión deja su ficha en la carpeta compartida (fichas.ts) y su registro del
// día; el panel (panel.tsx) enseña cinco pestañas: Sesión (esta sesión), Todas (todas), Decisión (lo que te toca, con la
// respuesta que se manda a su sesión), Activo (lo que sigue en marcha) y Cuota (la cuota y el día). La barra de encima
// del mensaje es otro mod de este repo, `barra`. Dos frenos: antes de escribir un archivo que otra sesión está tocando en su
// turno, esta espera y aquella se entera; y antes de un restore, checkout o stash que se llevaría cambios sin commit de
// otra sesión, avisa (los dos, o solo el de git, o ninguno, según lo elegido al instalar: ajustes.ts). Claude le pasa
// su paso y sus decisiones con la herramienta «progreso», y una instrucción del mod se lo recuerda en cada sesión. Y la sesión
// en la que se llama a Doc (skills/doc), la maestra, comprueba los cierres de las demás (cierres.ts, rastro.ts, comprueba.ts)
import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type {
  Asignado, CierreGuardado, Cuota, CuotaGlobal, Decision, Entrega, Estado, Ficha, HechosSesion, Historico, Mandada, OtraCuenta, Paso, Pestana,
  Registro, Reparto, Tarea, TotalesHistorico, Veredicto,
} from '../types'
import { AJUSTES, leeAjustes } from './ajustes'
import { apunta, deEstaCuenta, llevaLaCuota, mejorLectura, puntosPorDolar, siguienteBarra, ventanaSemana } from './calculos'
import type { Acciones, Datos } from './comun'
import { decisionesDe, DESPLEGADOS, letra, sinToque, TOQUES, vistaPasos } from './comun'
import { SKILLS } from './atajos'
import { avisoDoc, enFicha, guardaCierre, guardaVeredicto, leeCierre, leeVeredicto, listaDe, losCierres, pideArreglo, quienDe, resultado, veredictoDe } from './cierres'
import { comprueba } from './comprueba'
import {
  apuntaCuenta, carpeta, casa, comoDoc, conRotulo, datosSesion, diaDe, enlaceDe, guarda, guardaGlobal, guardaHechos, guardaHistorico,
  guardaRegistro, idsEscritorio, leeGlobal, leeHechos, leeHistoricos, leeOtraCuenta, leeRegistros, leeTodas, leeTodo, maestraDe, migra, nombreDe, nombreTag,
  norm, repoDe, rotuloDe, TAGS,
} from './fichas'
import { delPeriodo, desplaza, guardaEntregado, juntaEntregas, leeEntregado, leeEntregados } from './entregado'
import { estaSemana, esteMes, historicoDe, juntaHechos, mesesDe, totalesDe } from './historico'
import { informeHtml, informeTexto } from './informe'
import { pendientesDe, respuestaDe } from './pajaro'
import {
  guardaAsignado, idsEnDiscoGuardados, leeAsignado, leeAsignados, menosUsado, migraReparto, repartoDe, sesionesDeLaApp,
} from './reparto'
import { panel } from './panel'
import { rastroDe } from './rastro'
import { cifrasDe, etiquetaDe, nombrePeriodo, periodoDicho, periodosDe } from './resumen'
import type { Periodo } from './resumen'
import { contesta, encimaDe, preguntaCon, preguntando } from './resumen-muestra'
import { aspectoDicho, ASPECTOS, paginaDe } from './resumen-pagina'
import type { Aspecto } from './resumen-pagina'
import { siguienteVista } from './semana'
import { analiza, anterioresDe, entregaDe, resumenDe, RUN, tocados } from './sesion'
import type { Analisis } from './sesion'
import { sesionesEnDisco, tokensDe, transcripcionesDe } from './tokens'
import type { Transcripcion } from './tokens'

const PANE = 'd-137'
const SUYAS = 'mcp__d-137__'
const HERRAMIENTA = `${SUYAS}progreso`
// Desde la 1.7.0: con la que una sesión le deja su cierre a Doc, y con la que Doc los mira
const HERRAMIENTA_CIERRE = `${SUYAS}cierre`
const HERRAMIENTA_COMPRUEBA = `${SUYAS}comprueba`
const EDITAN = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']
const ORDENES = ['Bash', 'PowerShell']
// Lo que cambia cosas: si la sesión lo usa después de dejar su cierre, el cierre ya no vale
const CAMBIAN = [...EDITAN, ...ORDENES, 'Agent', 'Task', 'Workflow']
const LATIDO = 3000
const RETIENE = 10 * 60 * 1000
const DIAS = ['dom.', 'lun.', 'mar.', 'mié.', 'jue.', 'vie.', 'sáb.']
// Lo que se lleva por delante los cambios sin commit de un repo (23-oct: el freno de la lección de las sesiones
// paralelas, que el 18-oct dejó vacío el índice de la memoria)
const DESHACE = /\bgit\b(?:\s+-C\s+("[^"]*"|'[^']*'|\S+))?\s+(?:restore|checkout|switch|stash|clean|reset\s+--hard)\b/i
// Cómo empieza la respuesta que un panel manda a la sesión que preguntó: la de allí solo la pasa como de la persona si
// empieza así, viene de este mod y tiene decisiones pendientes
const MARCA = 'D-137 · respuesta: '
// Lo que manda «Mods» a las demás sesiones para que su mod se recargue (28-oct)
const RECARGA = 'D-137 · recarga el mod'
const RESPUESTA = 'Respuesta desde el panel D-137'
// Lo que manda ■ de Trabajador a la sesión de lo que hay que parar, que es la única que puede, y lo que esta
// contesta si no ha podido
const PARA = 'D-137 · para '
const NO_PARA = 'D-137 · no se pudo parar '
// Lo que manda «Pasárselo» a la sesión de un cierre con fallos (desde la 1.7.0)
const FALLOS = 'D-137 · fallos del cierre: '

const ficha = atom({ plugin: 'd-137', key: 'ficha' } as const, null as Ficha | null)
const otras = atom({ plugin: 'd-137', key: 'otras' } as const, [] as Ficha[])
const estado = atom({ plugin: 'd-137', key: 'estado' } as const, 'esperando' as Estado)
const pasos = atom({ plugin: 'd-137', key: 'pasos' } as const, [] as Paso[])
// Los pasos de la tarea que dijo Claude (su plan): siguen entre turnos hasta que acaban o se limpian
const plan = atom({ plugin: 'd-137', key: 'plan' } as const, [] as string[])
const toca = atom({ plugin: 'd-137', key: 'toca' } as const, [] as Decision[])
const hecho = atom({ plugin: 'd-137', key: 'hecho' } as const, '')
const inicio = atom({ plugin: 'd-137', key: 'inicio' } as const, 0)
const fin = atom({ plugin: 'd-137', key: 'fin' } as const, 0)
const aviso = atom({ plugin: 'd-137', key: 'aviso' } as const, '')
const cuota = atom({ plugin: 'd-137', key: 'cuota' } as const, {} as Cuota)
const marcha = atom({ plugin: 'd-137', key: 'marcha' } as const, [] as Tarea[])
const entregas = atom({ plugin: 'd-137', key: 'entregas' } as const, [] as Entrega[])
// La clave de cada sesión por cada id con que se ha abierto (personajes), para juntar sus filas en «Por sesión»
const claves = atom({ plugin: 'd-137', key: 'claves' } as const, {} as Record<string, string>)
const registros = atom({ plugin: 'd-137', key: 'registros' } as const, [] as Registro[])
const global = atom({ plugin: 'd-137', key: 'global' } as const, { dias: {}, horas: {} } as CuotaGlobal)
// Lo de todas las sesiones que ha habido, ya sumado, para la ficha de Doc
const historico = atom({ plugin: 'd-137', key: 'historico' } as const, null as TotalesHistorico | null)
const historicoSemana = atom({ plugin: 'd-137', key: 'historicoSemana' } as const, null as TotalesHistorico | null)
const historicoTodo = atom({ plugin: 'd-137', key: 'historicoTodo' } as const, null as TotalesHistorico | null)
// Lo hecho de cada sesión, sin caducar, para «Lo hecho» de Cuota por mes y por año (1-dic)
const hechosGuardados = atom({ plugin: 'd-137', key: 'hechosGuardados' } as const, [] as HechosSesion[])
// Cuántas sesiones tienen cada personaje (reparto.ts), para el selector
const reparto = atom({ plugin: 'd-137', key: 'reparto' } as const, null as Reparto | null)
// Lo de la vista: la pestaña, lo desplegado, lo pulsado y lo elegido en Decisión (por defecto, todo plegado)
const pestana = atom({ plugin: 'd-137', key: 'pestana' } as const, 'marty' as Pestana)
const abiertos = atom({ plugin: 'd-137', key: 'abiertos' } as const, {} as Record<string, boolean>)
const repoSel = atom({ plugin: 'd-137', key: 'repoSel' } as const, null as string | null)
const elegida = atom({ plugin: 'd-137', key: 'elegida' } as const, null as string | null)
const filtro = atom({ plugin: 'd-137', key: 'filtro' } as const, 'todas')
const tocaSel = atom({ plugin: 'd-137', key: 'tocaSel' } as const, null as string | null)
const tocaPaso = atom({ plugin: 'd-137', key: 'tocaPaso' } as const, 0)
const elecciones = atom({ plugin: 'd-137', key: 'elecciones' } as const, {} as Record<string, number>)
const mandadas = atom({ plugin: 'd-137', key: 'mandadas' } as const, {} as Record<string, Mandada>)
const vistos = atom({ plugin: 'd-137', key: 'vistos' } as const, [] as string[])
const marchaVista = atom({ plugin: 'd-137', key: 'marchaVista' } as const, 'activos')
const marchaTipo = atom({ plugin: 'd-137', key: 'marchaTipo' } as const, '')
const cuandoModo = atom({ plugin: 'd-137', key: 'cuandoModo' } as const, 'semana')
const diaModo = atom({ plugin: 'd-137', key: 'diaModo' } as const, 'sesion')
// La unidad de «Por sesión» en Cuota: el %, por defecto, los millones de tokens o los dólares (28-oct)
const unidad = atom({ plugin: 'd-137', key: 'unidad' } as const, 'pct')
const periodo = atom({ plugin: 'd-137', key: 'periodo' } as const, 'mes')
// El de «Lo hecho» de Cuota (28-nov)
const diaPeriodo = atom({ plugin: 'd-137', key: 'diaPeriodo' } as const, '')
// El de «Entregado» (28-nov)
const entregadoPeriodo = atom({ plugin: 'd-137', key: 'entregadoPeriodo' } as const, '')
// La lista desplegada de «Entregado», con su propio scroll (28-nov: «siempre visibles 5, 6 u 8… y anclado el pie»):
// desde qué entrega se ve
const entregadoDesde = atom({ plugin: 'd-137', key: 'entregadoDesde' } as const, 0)
// De qué es la media de «La semana, día a día», con sus tres botones (28-nov: «mes, trimestre y año»)
const semanaMedia = atom({ plugin: 'd-137', key: 'semanaMedia' } as const, 'mes')
// Si se ven las cifras de esa media, con el ojo a la derecha de sus botones; por defecto, no (1-dic)
const semanaCifras = atom({ plugin: 'd-137', key: 'semanaCifras' } as const, false)
// Cuál de sus cuatro vistas (semana.tsx; 17-dic)
const semanaVista = atom({ plugin: 'd-137', key: 'semanaVista' } as const, 'vertical')
// La barra de arriba de Cuota, con el botón de su título, y la otra cuenta, si la hay (17-dic). Con otra clave desde la 1.8.0, que sale en «Hoy»:
// las sesiones guardaban la que tenían puesta
const barraPortales = atom({ plugin: 'd-137', key: 'barraArriba' } as const, '')
const otraCuenta = atom({ plugin: 'd-137', key: 'otraCuenta' } as const, null as OtraCuenta | null)
// La casilla pulsada de «Cuándo lo usas» (28-nov)
const horaSel = atom({ plugin: 'd-137', key: 'horaSel' } as const, null as { fila: string; hora: number } | null)
// las filas de «Cuándo lo usas», en su orden: plegado y desplegado (portales.tsx; calculos.ts, horasDe), para las flechas
const ORDEN_CU = [['entre', 'finde', 'hoy'], ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']]
const confirma = atom({ plugin: 'd-137', key: 'confirma' } as const, '')

const DESCRIPCION =
  'Pone al día el panel «D-137» que la persona ve junto al chat: el paso de ahora, en una línea y en palabras sencillas ' +
  '(paso); los pasos de la tarea, de 4 a 8, como el plan que le cuentas (plan); lo hecho al terminar, en una línea ' +
  '(hecho); y las decisiones que le tocan, cada una con su título, sus opciones, la recomendada (contando desde 0) y, ' +
  'si ayuda, una o dos frases de contexto (decisiones).'
const ESQUEMA = {
  type: 'object',
  properties: {
    plan: {
      type: 'array', items: { type: 'string' },
      description: 'Los pasos de la tarea, de 4 a 8, cortos y en palabras sencillas: los mismos del plan que le cuentas',
    },
    paso: { type: 'string', description: 'El paso de ahora: uno de los del plan (su texto o su número), o uno nuevo' },
    hecho: { type: 'string', description: 'Al terminar: lo hecho, en una línea' },
    decisiones: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          opciones: { type: 'array', items: { type: 'string' } },
          recomendada: { type: 'integer', description: 'La opción recomendada, contando desde 0' },
          contexto: { type: 'string', description: 'Una o dos frases con lo que hace falta saber para decidir sin ir a la sesión' },
        },
        required: ['titulo', 'opciones', 'recomendada'],
      },
    },
  },
}
const DESCRIPCION_CIERRE =
  'Le deja a Doc, la sesión maestra del panel «D-137», el resumen con el que se cierra esta sesión (resumen: entero y tal cual, ' +
  'desde la línea CIERRE), para que compruebe que es verdad. Es lo último de la skill d-137:cierre: lo que cambies después lo deja sin valor.'
const ESQUEMA_CIERRE = {
  type: 'object',
  properties: { resumen: { type: 'string', description: 'El resumen del cierre, entero: desde la línea CIERRE hasta el final de «Queda»' } },
  required: ['resumen'],
}
const DESCRIPCION_COMPRUEBA =
  'Solo para Doc, la sesión maestra del panel «D-137»: vuelve a mirar el cierre que ha dejado una sesión (sesion: su nombre), en ' +
  'el disco, en git y con lo que esa sesión hizo. Con aclarado se quita un fallo que el cierre sí explica, con otras palabras; con ' +
  'falta se añade lo que el cierre no dice y debería. Con resumen, en vez de sesion, mira uno pegado a mano: solo lo que está en el disco.'
const ESQUEMA_COMPRUEBA = {
  type: 'object',
  properties: {
    sesion: { type: 'string', description: 'El nombre de la sesión que dejó el cierre' },
    resumen: { type: 'string', description: 'Un cierre pegado a mano, entero, si la sesión no lo dejó con el mod' },
    aclarado: {
      type: 'array',
      items: {
        type: 'object',
        properties: { fallo: { type: 'integer', description: 'Su número en la lista' }, por: { type: 'string', description: 'Dónde lo explica el cierre, en una línea' } },
        required: ['fallo', 'por'],
      },
    },
    falta: { type: 'array', items: { type: 'string' }, description: 'Lo que echas en falta, una línea por cosa' },
  },
}
// Lo que el mod añade a las instrucciones de cada sesión (23-oct: «que Claude rellene el panel solo»)
const INSTRUCCION =
  'Panel «D-137»: la persona ve junto al chat en qué estás y lo que le toca decidir, también desde sus otras sesiones. ' +
  'Al empezar una tarea de varios pasos, llama a la herramienta mcp__d-137__progreso con `plan` (de 4 a 8 pasos ' +
  'cortos, en palabras sencillas: los del plan que le cuentes) y, cada vez que pases al siguiente, con `paso` (su ' +
  'texto o su número); el panel enseña esos pasos, no cada orden. Antes de acabar un turno en el que le pidas decidir ' +
  'algo, llámala con `decisiones` (cada ' +
  'una con su título, sus opciones, la recomendada, contando desde 0, y un `contexto` de una o dos frases si hace ' +
  'falta para decidir sin leer el chat) y `hecho` (lo hecho, en una línea). Las decisiones siguen en el panel hasta ' +
  'que las conteste, desde el panel o en el chat: un mensaje suyo las quita del panel al llegar, y si alguna sigue ' +
  'sin contestar, vuelve a mandarla con `decisiones` antes de acabar el turno. Su respuesta puede llegarte desde el ' +
  'panel de otra sesión, como un mensaje suyo que empieza por «Respuesta desde el panel D-137».'
// Lo que lee Claude al lado del mensaje de la persona que quitó del panel sus decisiones pendientes (prompt.submit)
const quitadas = (decs: Decision[]) =>
  'D-137: al llegar este mensaje de la persona, el panel ha quitado las decisiones que tenías pendientes. Si no las ' +
  'contesta todas, vuelve a mandar las que sigan sin contestar con `decisiones` antes de acabar el turno:\n' +
  decs
    .map((d, i) => {
      const ops = d.opciones.map((o, k) => `${letra(k)}) ${o}${k === d.recomendada ? ' (recomendada)' : ''}`)
      return `${i + 1}. ${d.titulo}: ${ops.join(' · ')}`
    })
    .join('\n')

const nombreArchivo = (ruta: unknown) => String(ruta ?? '').split(/[\\/]/).pop() ?? ''
// Las herramientas sin descripción propia, en palabras (28-nov: el panel decía «Ahora:
// _session_mgmt__set_session_title», el nombre de una herramienta, cortado)
const HERRAMIENTAS: Record<string, string> = {
  ToolSearch: 'Cargar herramientas', TaskStop: 'Parar una tarea', TaskOutput: 'Leer la salida de una tarea',
  SendUserFile: 'Mandarte un archivo', WebSearch: 'Buscar en la web', WebFetch: 'Leer una página web',
  AskUserQuestion: 'Preguntarte algo', ExitPlanMode: 'Proponerte el plan', EnterPlanMode: 'Ponerse a planear',
  NotebookEdit: 'Editar un cuaderno', MultiEdit: 'Editar', TodoWrite: 'Apuntar la lista de tareas', Monitor: 'Vigilar una tarea',
  ScheduleWakeup: 'Programar una vuelta', SendMessage: 'Escribir a otra sesión', ListAgents: 'Ver las otras sesiones',
  Workflow: 'Lanzar un flujo de agentes', Artifact: 'Publicar una página', ReadNotifications: 'Leer los avisos', LS: 'Listar una carpeta',
}
// Las de un servidor MCP (mcp__<servidor>__<herramienta>, y el servidor puede llevar «_»: ccd_session_mgmt): las de la
// app y las del navegador, en palabras; las demás, su nombre con espacios
const MCP: Record<string, string> = {
  set_session_title: 'Poner nombre a la sesión', start_session: 'Abrir otra sesión', list_sessions: 'Ver las sesiones',
  get_session: 'Mirar otra sesión', send_message: 'Escribir a otra sesión', archive_session: 'Archivar una sesión',
  update_plan: 'Poner al día la lista de pasos', wrap_up: 'Cerrar el turno', mark_chapter: 'Marcar un capítulo',
  show_pane: 'Enseñarte un panel', navigate: 'Abrir una página', computer: 'Usar el navegador', find: 'Buscar en la página',
  read_page: 'Leer la página', get_page_text: 'Leer la página', javascript_tool: 'Probar algo en la página',
  browser_batch: 'Usar el navegador', preview_start: 'Abrir la vista previa', progreso: 'Poner al día el panel',
  cierre: 'Dejarle el cierre a Doc', comprueba: 'Comprobar un cierre',
}
const conEspacios = (s: string) => {
  const t = s.replace(/[_-]+/g, ' ').trim()
  return t ? `${t[0]?.toUpperCase() ?? ''}${t.slice(1)}` : s
}
export function nombreHerramienta(tool: string): string {
  const m = /^mcp__(.+?)__(.+)$/.exec(tool)
  if (m) return MCP[m[2] ?? ''] ?? conEspacios(m[2] ?? tool)
  return HERRAMIENTAS[tool] ?? conEspacios(tool)
}
// Cada herramienta, en las palabras con que se la ve trabajar: la descripción de una orden, o qué fichero toca
function describe(e: Record<string, unknown>): string {
  switch (String(e.tool)) {
    case 'Bash':
    case 'PowerShell':
      return String(e.description || e.command || e.tool).slice(0, 90)
    case 'Read':
      return `Leer ${nombreArchivo(e.file_path)}`
    case 'Edit':
      return `Editar ${nombreArchivo(e.file_path)}`
    case 'Write':
      return `Escribir ${nombreArchivo(e.file_path)}`
    case 'Grep':
    case 'Glob':
      return `Buscar «${String(e.pattern ?? '').slice(0, 40)}»`
    case 'Agent':
      return `Agente: ${String(e.description ?? '')}`
    case 'Skill':
      return `Skill ${String(e.skill ?? '')}`
    default:
      return nombreHerramienta(String(e.tool))
  }
}
// La última línea que ha escrito una orden en segundo plano, sin colores de terminal
function ultimaLinea(txt: string): string {
  const lineas = txt.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').split(/[\r\n]+/).map(l => l.trim()).filter(Boolean)
  return (lineas[lineas.length - 1] ?? '').slice(0, 100)
}

// Lo que cada sesión sabía de las demás en el latido anterior, para avisar de lo que cambia (no se guarda: tras una
// recarga, el primer latido solo apunta)
let antes: Map<string, { estado: string; toca: number }> | null = null
// Si Claude ya ha dicho su paso en este turno: entonces la ficha enseña ese, y no la última herramienta
let hito = false
// Las órdenes de deshacer que el freno ya avisó en este turno: si Claude la repite tras comprobarlo, pasa
let avisadas = new Set<string>()
// Cuándo vio el panel por primera vez cada agente que corre, y cómo acaban: lo demás (running, pending, waiting, idle) es seguir vivo
const vistosAgentes = new Map<string, number>()
const ACABADOS = ['completed', 'failed', 'killed']
// Los archivos del repo cambiados sin commit (para «En el mismo repo») y lo escrito en «Otra» de Decisión (sin redibujar
// a cada tecla)
let cambiados: string[] = []
const TEXTOS: Record<string, string> = {}
// El id de escritorio de cada sesión abierta (para el enlace de las que traen ficha de antes), al día cada 30 s
let ESCRITORIO = new Map<string, string>()
// La última pestaña que se eligió en cualquier sesión (su hora), para no volver a aplicarla
let vistaVista = 0
async function apuntaPestana($: any, p: Pestana) {
  try {
    await $.fs.write(`${await carpeta($)}/vista.json`, JSON.stringify({ pestana: p, t: await $.clock.now() }))
  } catch {
    // sin carpeta compartida: se queda en esta sesión
  }
}
// El selector de personaje (selector.tsx) se cierra al irse de la pestaña
const cierraAlIrse = ($: any) => update($, abiertos, a => (a.selector ? { ...a, selector: false } : a))
async function sigueVista($: any) {
  try {
    const v = JSON.parse(await $.fs.read(`${await carpeta($)}/vista.json`)) as { pestana?: Pestana; t?: number }
    if (!v.pestana || !v.t || v.t <= vistaVista) return
    vistaVista = v.t
    if ((await read($, pestana)) === v.pestana) return
    await update($, pestana, () => v.pestana as Pestana)
    await cierraAlIrse($)
  } catch {
    // aún no hay ninguna elegida
  }
}
const enlaceDeFicha = (f: Ficha) => f.enlace ?? enlaceDe(ESCRITORIO.get(f.id))
// El registro de esta sesión y la última lectura de la cuota, para saber cuándo cambió
let miRegistro: Registro | null = null
let ultimaLectura = ''
let cuandoLectura = 0

// Cada cambio, sobre la ficha de ese momento: varios llegan a la vez (el personaje, la carpeta, la cuota), y uno leído
// antes de que otro la cambiara lo pisaba (se vio el 5-nov: la carpeta se perdía al apuntar el personaje)
async function cambiaFicha($: any, fn: (f: Ficha) => Ficha) {
  let nueva: Ficha | null = null
  await update($, ficha, f => (f ? (nueva = fn(f)) : f))
  if (nueva) await guarda($, nueva)
}
// Las decisiones contestadas, fuera de aquí y de la ficha: los paneles de todas las sesiones dejan de verlas en el
// latido siguiente
async function quitaDecisiones($: any) {
  await update($, toca, () => [])
  await cambiaFicha($, x => ({ ...x, toca: [], decisiones: [] }))
}
// El nombre de la sesión cambia (la app le pone uno tras el primer mensaje, y se puede renombrar), y con él su rótulo.
// Si la app aún no ha apuntado este id (tras /clear tarda un poco), nada: la ficha sigue con lo que tenía (la revisión del
// 28-nov: se quedaba sin nombre ni enlace y con el nombre de la carpeta)
async function alDia($: any) {
  const s = await datosSesion($)
  if (!Object.keys(s).length) return
  const nombre = s.name ?? ''
  const raiz = nombreDe(await $.session.root())
  const enlace = enlaceDe(s.hostSessionId)
  await cambiaFicha($, f => {
    const rotulo = f.propio ? f.rotulo : rotuloDe(nombre, raiz)
    return f.nombre === nombre && f.rotulo === rotulo && f.enlace === enlace ? f : { ...f, nombre, rotulo, enlace }
  })
}
async function alDiaRepo($: any) {
  const r = await repoDe($, String(await $.session.cwd()))
  cambiados = r.cambiados
  await cambiaFicha($, f => (JSON.stringify(f.repo) === JSON.stringify(r.repo) ? f : { ...f, repo: r.repo }))
}
// El personaje de esta sesión (reparto.ts): el que tiene guardado por su código o, si es nueva, uno de los menos usados.
// La app apunta el código de la sesión un momento después de arrancarla (se vio el 5-nov: 1,3 s después), y un proceso de
// reserva de la app (spare, en ~/.claude/spares) no lo tiene hasta que se usa: mientras, la ficha va sin personaje y no
// sale en los paneles. Al usarlo, la app lo arranca otra vez con otro id o le deja el suyo y le apunta el código sin
// avisar (se vio el 10-nov: a una sesión le llegó 35 s después de arrancar, cuando ya nadie lo esperaba, y se quedó sin
// personaje y sin poder elegirlo): pasada la espera del arranque, el latido sigue mirando hasta que llega (tarde).
// Fuera de la app, la clave es su id
let claveSesion: string | null = null
const ESPERA_CLAVE = 500
const INTENTOS_CLAVE = 40
// Lo que dura la espera del arranque, con margen: hasta entonces el latido no mira, para no cruzarse con ella
const SIN_CLAVE_TRAS = ESPERA_CLAVE * INTENTOS_CLAVE + 5000
function asigna($: any, id: string, intento = 0, tarde = false) {
  void (async () => {
    if ((await $.session.id()) !== id) return
    // la primera vez, las sesiones que ya existen se quedan con el que tenían
    if (intento === 0) await migraReparto($, () => sesionesDeLaApp($)).catch(() => 0)
    const s = await datosSesion($)
    const enApp = !s.entrypoint || s.entrypoint === 'claude-desktop'
    if (!s.hostSessionId && enApp && intento < INTENTOS_CLAVE) {
      $.clock.after(ESPERA_CLAVE, () => asigna($, id, intento + 1))
      return
    }
    // una de reserva sin usar; y, cuando mira el latido, mientras la app no le haya apuntado su código (cambia antes de
    // carpeta: con su id por clave, el personaje se perdería al abrirla la app con otro id)
    if (!s.hostSessionId && ((tarde && enApp) || /\/\.claude\/spares\//.test(`${norm(String(await $.session.cwd()))}/`))) return
    const clave = s.hostSessionId ?? id
    claveSesion = clave
    // lo entregado de esta sesión, guardado por su clave, y el cierre que dejó, si aún vale
    void cargaEntregado($)
    void recuperaCierre($)
    let a: Asignado | null = await leeAsignado($, clave)
    // uno que ya no se reparte (como el de dos cabezas), otro: con él, la sesión no saldría en los paneles
    if (!a || !TAGS.includes(a.tag)) {
      const r = await alDiaReparto($, clave)
      a = { clave, tag: menosUsado(r.cuentas), desde: await $.clock.now(), ids: [...(a?.ids ?? []).filter(x => x !== id), id].slice(-30),
        ...(s.name ? { nombre: s.name } : {}) }
      await guardaAsignado($, a)
    } else if (!a.ids.includes(id) || (s.name && a.nombre !== s.name)) {
      a = { ...a, ids: [...a.ids.filter(x => x !== id), id].slice(-30), ...(s.name ? { nombre: s.name } : {}) }
      await guardaAsignado($, a)
    }
    const tag = a.tag
    await cambiaFicha($, f => (f.id === id && f.tag !== tag ? { ...f, tag } : f))
    await refresca($)
    await alDiaReparto($)
  })().catch(() => undefined)
}
// Cuántas sesiones tienen cada personaje: las de la app, también las archivadas, o, sin ella, las que siguen en el disco
// (guardadas unos minutos)
async function alDiaReparto($: any, clave = claveSesion): Promise<Reparto> {
  const app = await sesionesDeLaApp($)
  const asignados = await leeAsignados($)
  const ahora = await $.clock.now()
  const enDisco = app ? undefined : await idsEnDiscoGuardados($, await casa($), asignados, clave, ahora)
  const r = repartoDe(asignados, { app, enDisco, yo: clave ?? undefined, ahora })
  await update($, reparto, () => r)
  return r
}
// Un mensaje a otra sesión. Si no le llega (ya no está, o no lo acepta), falla: hasta la 1.7.0, el panel decía «Mandado» igual
async function escribeA($: any, id: string, text: string) {
  const r = await $.session.send({ to: { sessionId: id }, text })
  if (r?.isDelivered === false) throw new Error(String(r.reason ?? 'no le ha llegado'))
}
function avisa($: any, texto: string) {
  Promise.resolve()
    .then(() => $.ui.toast(texto))
    .catch(() => undefined)
}
// Las fichas del disco como se ven en los paneles: la maestra, con la cara y el nombre de Doc
async function comoSeVen($: any): Promise<Ficha[]> {
  const todas = await leeTodas($)
  const m = maestraDe(todas)
  return todas.map(f => comoDoc(f, m))
}
async function refresca($: any) {
  const todas = await leeTodas($)
  const yo = await read($, ficha)
  const m = maestraDe([yo, ...todas.filter(x => x.id !== yo?.id)])
  // sin personaje todavía (la que aún no sabe su código, un proceso de reserva de la app), no sale
  const resto = todas.filter(x => x.id !== yo?.id && TAGS.includes(x.tag))
    .map(x => (x.enlace || !ESCRITORIO.has(x.id) ? x : { ...x, enlace: enlaceDeFicha(x) }))
    .map(x => comoDoc(x, m))
  await update($, otras, () => resto)
  if (antes) {
    for (const f of resto) {
      const previo = antes.get(f.id)
      if (!previo) continue
      const quien = `${nombreTag(f.tag)} · ${f.rotulo}`
      const cosas = f.toca.length === 1 ? 'una cosa' : `${f.toca.length} cosas`
      if (previo.estado === 'trabajando' && f.estado === 'esperando') {
        avisa($, `${quien} ha terminado${f.toca.length ? ` y te toca decidir ${cosas}` : ''}`)
      } else if (previo.toca === 0 && f.toca.length) avisa($, `${quien} te espera: ${f.toca[0]}`)
    }
  }
  antes = new Map(resto.map(f => [f.id, { estado: f.estado, toca: f.toca.length }]))
}
// Lo que Claude Code sabe de la última respuesta: la cuota (la ventana de 5 horas y la de la semana) y lo que lleva
// costado la sesión; sin datos, nada
async function uso($: any): Promise<{ cuota: Cuota; usd: number | null; semana: number | null; contexto: number | null }> {
  try {
    const u = await $.session.usage()
    const c: Cuota = {}
    for (const r of (u.rateLimits ?? []) as { kind: string; percentUsed: number; resetsAt?: string }[]) {
      const cuando = r.resetsAt ? new Date(r.resetsAt) : null
      const vale = cuando !== null && !Number.isNaN(cuando.getTime())
      if (r.kind === 'seven_day') {
        c.semana = { pct: r.percentUsed, resetsAt: r.resetsAt, renueva: vale ? `se renueva el ${DIAS[cuando.getDay()] ?? ''}` : undefined }
      } else if (r.kind === 'five_hour') c.horas = { pct: r.percentUsed, resetsAt: r.resetsAt }
    }
    const usd = typeof u.cost?.usd === 'number' ? u.cost.usd : null
    const contexto = typeof u.context?.percent === 'number' ? u.context.percent : null
    return { cuota: c, usd, semana: c.semana?.pct ?? null, contexto }
  } catch {
    return { cuota: {}, usd: null, semana: null, contexto: null }
  }
}
// Lo que lleva gastado hoy esta sesión, en % de la semana: los dólares de hoy de su registro, y lo poco que aún no ha
// apuntado, por lo que vale cada dólar esos días; sin con qué calcularlo, null
async function gastoHoy($: any, usd: number | null): Promise<number | null> {
  const ahora = await $.clock.now()
  const g = await read($, global)
  const k = puntosPorDolar(g, deEstaCuenta(await read($, registros), g), ahora)
  if (k === null) return null
  const deHoy = deEstaCuenta(miRegistro ? [miRegistro] : [], g)[0]?.dias[diaDe(ahora)]?.usd ?? 0
  const visto = miRegistro?.visto
  const falta = usd !== null && typeof visto === 'number' ? Math.max(0, usd - visto) : 0
  return (deHoy + falta) * k
}
async function alDiaCuota($: any) {
  const ahora = await $.clock.now()
  const u = await uso($)
  await update($, cuota, () => u.cuota)
  const lectura = JSON.stringify([u.cuota.semana?.pct, u.cuota.horas?.pct])
  if (lectura !== ultimaLectura) {
    ultimaLectura = lectura
    cuandoLectura = ahora
  }
  await apuntaGasto($, u.usd)
  const hoy = await gastoHoy($, u.usd)
  await cambiaFicha($, f => ({
    ...f,
    usd: u.usd ?? f.usd,
    contexto: u.contexto ?? f.contexto,
    gasto: hoy,
    lectura: u.cuota.semana || u.cuota.horas ? {
      semana: u.cuota.semana?.pct, horas: u.cuota.horas?.pct, renuevaSemana: u.cuota.semana?.resetsAt,
      renuevaHoras: u.cuota.horas?.resetsAt, cuando: cuandoLectura,
    } : f.lectura,
  }))
}
// Una sola sesión lleva la cuota de las de su cuenta: con la lectura más nueva de cada una, apunta el día y las horas
async function llevaCuota($: any) {
  const yo = await read($, ficha)
  if (!yo) return
  const todas = [yo, ...(await read($, otras))].filter(f => (f.cuenta ?? '') === (yo.cuenta ?? ''))
  const g = await leeGlobal($)
  if (!g) return
  await update($, global, () => g)
  if (!llevaLaCuota(yo, todas)) return
  const mejor = mejorLectura(todas.map(f => f.lectura).filter((l): l is NonNullable<Ficha['lectura']> => !!l))
  if (typeof mejor.semana !== 'number') return
  const nuevo = apunta(g, mejor.semana, mejor.renueva, await $.clock.now())
  if (nuevo === g) return
  await guardaGlobal($, nuevo)
  await update($, global, () => nuevo)
}
// La otra cuenta de Claude de este PC, para la barra de arriba de Cuota
async function alDiaOtraCuenta($: any) {
  const o = await leeOtraCuenta($)
  const nueva = o ? { nombre: '', pct: o.pct, resetsAt: o.resetsAt } : null
  await update($, otraCuenta, (x: OtraCuenta | null) => (JSON.stringify(x) === JSON.stringify(nueva) ? x : nueva))
}
// El registro de la sesión: lo que costó y lo que hizo cada día. Se cambia con `fn` sobre el de ahora (o uno nuevo), con
// su nombre al día, y se guarda. De uno en uno, en cola: el gasto, lo hecho y los tokens llegan a la vez, y uno pisaría
// al otro
let colaRegistro: Promise<void> = Promise.resolve()
function cambiaRegistro($: any, fn: (r: Registro, ahora: number) => Registro | null): Promise<void> {
  const paso = colaRegistro.then(async () => {
    const yo = await read($, ficha)
    if (!yo) return
    const ahora = await $.clock.now()
    const r = fn(miRegistro ?? { id: yo.id, tag: yo.tag, rotulo: yo.rotulo, nombre: yo.nombre, dias: {} }, ahora)
    if (!r) return
    miRegistro = { ...r, tag: yo.tag, rotulo: yo.rotulo, nombre: yo.nombre }
    await guardaRegistro($, miRegistro)
    await update($, registros, l => [...l.filter(x => x.id !== yo.id), miRegistro as Registro])
  })
  colaRegistro = paso.catch(() => undefined)
  return paso
}
const ceros = () => Array.from({ length: 24 }, () => 0)
// Lo que costó, a medida que llega: lo que ha subido el coste de la sesión desde lo último apuntado (`visto`), en el día
// y la hora de ahora. Así cada dólar cuenta una vez, también lo de los subagentes, que el coste de la sesión ya suma, y
// lo que gastan en segundo plano entre turnos (antes se apuntaba lo de cada turno, y los turnos de los subagentes
// también lo apuntaban: salía dos veces). La primera vez solo toma nota de lo que lleva, que ya estaba apuntado. Al
// reabrir una sesión el coste sale a cero y enseguida vuelve a lo que llevaba, que no es gasto nuevo (hasta el 1-nov, al reabrir
// la app, cada sesión apuntaba ese rato todo lo que llevaba costado): `alto` guarda hasta dónde había llegado
async function apuntaGasto($: any, usd: number | null) {
  if (usd === null) return
  await cambiaRegistro($, (r, ahora) => {
    if (typeof r.visto !== 'number') return { ...r, visto: usd }
    if (usd < r.visto) return { ...r, visto: usd, alto: Math.max(r.alto ?? 0, r.visto) }
    const { alto, ...sinAlto } = r
    const vuelve = typeof alto === 'number' && usd >= alto
    const base = vuelve ? sinAlto : r
    const mas = usd - (vuelve ? alto : r.visto)
    if (mas < 0.0005) return usd === r.visto ? null : { ...base, visto: usd }
    const dia = diaDe(ahora)
    const x = r.dias[dia] ?? { usd: 0, hechos: [] }
    const usdH = (x.usdH ?? ceros()).slice()
    const h = new Date(ahora).getHours()
    usdH[h] = (usdH[h] ?? 0) + mas
    return { ...base, visto: usd, dias: { ...r.dias, [dia]: { ...x, usd: x.usd + mas, usdH } } }
  })
}
// Lo que hizo: lo hecho de cada tarea, con su hora (los últimos 40 del día)
async function apuntaHecho($: any, texto: string) {
  if (!texto) return
  await cambiaRegistro($, (r, ahora) => {
    const dia = diaDe(ahora)
    const x = r.dias[dia] ?? { usd: 0, hechos: [] }
    return { ...r, dias: { ...r.dias, [dia]: { ...x, hechos: [...x.hechos, { t: ahora, texto: texto.slice(0, 140) }].slice(-40) } } }
  })
}
// Una transcripción entera. Hasta 4 MiB, con $.fs.read; si pesa más, la app no deja leerla de una vez (28-oct:
// el bloque de Marty salía a cero), y se lee por PowerShell, sin lo que no hace falta: fuera las peticiones a la API y
// las copias de los archivos, y de cada resultado de una herramienta (casi la mitad del archivo), solo a qué llamada
// responde, cuándo y si falló. Se abre dejando escribir a los demás: StreamReader, por su ruta, no los deja, y lo que
// Claude Code guardaba mientras tanto se perdía (EBUSY): las sesiones largas se quedaban sin mensajes y, al reabrirlas,
// sin todo lo anterior al hueco (16-dic).
// Lo leído se guarda mientras el archivo no cambie (el de una sesión de antes ya no cambia), salvo lo que solo se lee una
// vez para el histórico (`recuerda`); y cuando crece, se lee solo lo añadido (16-dic: una de 3,9 GB se leía entera,
// 27 s, cada dos minutos). Para eso el guion acaba diciendo, tras «#», en qué byte empieza la última línea que da
// (`desde`), y la vez siguiente arranca en ella: si ya no es la misma, es que el archivo no solo ha crecido (Claude Code
// quita a veces su última línea), y se lee entero. La última línea puede estar a medias: se deja para la vez siguiente
const ADELGAZA = `$ErrorActionPreference = 'Stop'
$u8 = [Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = $u8
$f = [IO.FileStream]::new($ruta, 'Open', 'Read', 'ReadWrite, Delete')
[void]$f.Seek($desde, 'Begin')
$r = [IO.StreamReader]::new($f, $u8)
$o = [Console]::Out
$o.NewLine = [string][char]10
$va = $desde
while ($null -ne ($l = $r.ReadLine())) {
  $empieza = $va
  $va += $u8.GetByteCount($l) + 1
  if ($r.Peek() -lt 0 -and $f.Seek(-1, 'Current') -ge 0 -and $f.ReadByte() -ne 10) { break }
  if ($l.StartsWith('{"type":"api-request') -or $l.StartsWith('{"type":"file-history')) { continue }
  if ($l.Contains('"tool_result"') -and $l.Contains('"type":"user"')) {
    $u = [regex]::Match($l, '"uuid":"([^"]+)"').Groups[1].Value
    $t = [regex]::Match($l, '"timestamp":"([^"]+)"').Groups[1].Value
    $s = if ($l.Contains('"isSidechain":true')) { 'true' } else { 'false' }
    $e = if ($l.Contains('"is_error":true')) { ',"is_error":true' } else { '' }
    $ids = @([regex]::Matches($l, '"tool_use_id":"([^"]+)"') | ForEach-Object { '{"type":"tool_result","tool_use_id":"' + $_.Groups[1].Value + '"' + $e + '}' })
    $l = '{"type":"user","uuid":"' + $u + '","timestamp":"' + $t + '","isSidechain":' + $s + ',"message":{"content":[' + ($ids -join ',') + ']}}'
  }
  $o.WriteLine($l)
  $desde = $empieza
}
$o.WriteLine("#$desde")
$o.Flush()`
type Adelgazada = { texto: string; desde: number }
async function adelgaza($: any, ruta: string, desde: number): Promise<Adelgazada | null> {
  const guion = `$ruta = '${ruta.replace(/\//g, '\\').replace(/'/g, "''")}'\n[long]$desde = ${desde}\n${ADELGAZA}`
  let sale = ''
  try {
    const p = $.process.spawn({ argv: ['powershell.exe', '-NoProfile', '-NonInteractive', '-EncodedCommand', powershellCodificado(guion)] })
    for await (const trozo of p) if (trozo.stream === 'stdout') sale += trozo.text
  } catch {
    return null
  }
  // sin su «#», se ha quedado a medias
  const fin = sale.lastIndexOf('#')
  return /^#\d+\s*$/.test(sale.slice(fin)) ? { texto: sale.slice(0, fin), desde: Number(sale.slice(fin + 1)) } : null
}
const grandes = new Map<string, Adelgazada & { clave: string }>()
async function leeGrande($: any, f: Transcripcion, recuerda: boolean): Promise<string> {
  const clave = `${f.size}:${f.mtimeMs}`
  const antes = grandes.get(f.ruta)
  if (antes?.clave === clave) return antes.texto
  let leida: Adelgazada | null = null
  if (antes) {
    const ultima = antes.texto.slice(antes.texto.lastIndexOf('\n', antes.texto.length - 2) + 1)
    const mas = await adelgaza($, f.ruta, antes.desde)
    if (mas?.texto.startsWith(ultima)) leida = { texto: antes.texto + mas.texto.slice(ultima.length), desde: mas.desde }
  }
  leida ??= await adelgaza($, f.ruta, 0)
  if (!leida) return antes?.texto ?? ''
  if (recuerda) grandes.set(f.ruta, { clave, ...leida })
  return leida.texto
}
// Cada una, de una en una: al abrir la sesión se piden dos lecturas a la vez, y la segunda aprovecha la primera
const turnos = new Map<string, Promise<void>>()
export async function leeTranscripcion($: any, f: Transcripcion, recuerda: boolean): Promise<string> {
  if (f.size < 4194304) {
    try {
      return String(await $.fs.read(f.ruta))
    } catch {
      // un subagente que se acaba de borrar
      return ''
    }
  }
  const texto = (turnos.get(f.ruta) ?? Promise.resolve()).then(() => leeGrande($, f, recuerda))
  turnos.set(f.ruta, texto.then(() => undefined, () => undefined))
  return texto
}
// Lo que dicen las transcripciones de una sesión: las suyas y las de las sesiones de las que sigue, la que dice su resumen
// y, si aquella seguía de otra, también esa
async function leeSesion($: any, id: string, pista: string | null, recuerda: boolean) {
  const c = await casa($)
  const t = await transcripcionesDe($, c, id, pista)
  if (!t.archivos.length) return null
  const lee = (f: Transcripcion) => leeTranscripcion($, f, recuerda)
  const suyos = await Promise.all(t.archivos.map(lee))
  const antes: { texto: string; principal: boolean }[] = []
  const vistas = new Set([id.toLowerCase()])
  // (con lo que se ha leído de cada una: si una lectura falla y luego se puede, se vuelve a mirar)
  const huellaDe = (fs: Transcripcion[], textos: string[]) => fs.map((f, i) => `${f.ruta}:${f.size}:${f.mtimeMs}:${textos[i]?.length}`).join('|')
  let huella = huellaDe(t.archivos, suyos)
  let pendientes = anterioresDe(suyos[0] ?? '', id)
  while (pendientes.length && vistas.size < 6) {
    const otro = pendientes.shift() as string
    if (vistas.has(otro)) continue
    vistas.add(otro)
    const o = await transcripcionesDe($, c, otro, t.proyecto)
    const textos = await Promise.all(o.archivos.map(lee))
    huella += `|${huellaDe(o.archivos, textos)}`
    textos.forEach((texto, i) => antes.push({ texto, principal: i === 0 }))
    pendientes = [...pendientes, ...anterioresDe(textos[0] ?? '', otro)]
  }
  return {
    ...t, suyos, huella, sigue: [...vistas].slice(1),
    textos: [...antes, ...suyos.map((texto, i) => ({ texto, principal: i === 0 }))],
  }
}
// Lo de sus transcripciones: sus tokens (tokens.ts), cada día y cada hora, y el total; lo de toda la sesión para el
// bloque de Marty (sesion.ts), también de las sesiones de las que sigue: sus ratos de trabajo, lo que gastó cada uno y
// los archivos que ha tocado. Solo si han cambiado, y como mucho cada dos minutos (o al acabar un turno): leerlas la
// primera vez cuesta unos 0,15 s por cada 25 MB, y después, medio segundo. Las órdenes ya miradas no se vuelven a mirar.
// Y su histórico, que se queda aunque la sesión se borre: ese, siempre, que el coste sube un poco después que la
// transcripción y hay que apuntar hasta cuándo se la vio
let proyecto: string | null = null
let huellaTokens = ''
let tokensCuando = 0
const ordenesVistas = new Set<string>()
const tocadosTodos = new Map<string, number>()
let analisis: Analisis | null = null
let miHistorico: Historico | null = null
// Lo que había guardado al empezar a contar sus archivos (al abrir la sesión, al recargar el mod o tras /clear): a eso se suman
// los de después (historico.ts). Si aún no tiene nada porque la app la ha reabierto con otro id, lo de la de antes
let guardadoAntes: Historico | null | undefined
// (tras /clear, lo que aún lea la conversación de antes no escribe nada: `generacion` cambió mientras; la revisión del
// 28-nov: sus tokens iban al registro del id nuevo, y su histórico, al del nuevo, contado dos veces)
async function alDiaSesion($: any, ya = false) {
  const gen = generacion
  const sigue = () => gen === generacion
  const ahora = await $.clock.now()
  if (!ya && ahora - tokensCuando < 120000) return
  tokensCuando = ahora
  const id = await $.session.id()
  const l = await leeSesion($, id, proyecto, true)
  if (!l || !sigue()) return
  proyecto = l.proyecto
  if (l.huella !== huellaTokens) {
    huellaTokens = l.huella
    const tk = tokensDe(l.suyos)
    const an = analiza(l.textos)
    analisis = an
    // si en ella se llamó a Doc, también antes de recargar el mod o de volver a abrirla
    if (an.doc && ((await read($, ficha))?.doc ?? 0) < an.doc) await cambiaFicha($, f => ({ ...f, doc: Math.max(f.doc ?? 0, an.doc ?? 0) }))
    // lo entregado de toda la sesión, también lo de antes de reiniciar la app (28-nov)
    if (an.entregas.length) {
      await update($, entregas, x => juntaEntregas(an.entregas, x))
      await guardaEntregas($)
    }
    const raizCasa = norm(await casa($))
    if (!sigue()) return
    await tocados($, an, ordenesVistas, tocadosTodos, ahora, raizCasa)
    let empezo: number | undefined
    try {
      empezo = (await $.session.usage()).startedAt
    } catch {
      empezo = undefined
    }
    if (!sigue()) return
    const sesion = resumenDe(an, tocadosTodos.size, empezo)
    // (en cola: si mientras tanto llega /clear, no se apunta)
    await cambiaRegistro($, r => {
      if (!sigue()) return null
      const dias = { ...r.dias }
      for (const [dia, tokH] of Object.entries(tk.dias)) {
        const x = dias[dia] ?? { usd: 0, hechos: [] }
        dias[dia] = { ...x, tok: tokH.reduce((a, b) => a + b, 0), tokH }
      }
      return { ...r, tok: tk.total, dias, sesion }
    })
  }
  if (!analisis || !sigue()) return
  if (guardadoAntes === undefined) {
    const hs = await leeHistoricos($)
    if (!sigue()) return
    guardadoAntes = [id, ...l.sigue].map(x => hs.find(h => h.id.toLowerCase() === x.toLowerCase())).find(Boolean) ?? null
  }
  const base = miHistorico ?? (guardadoAntes?.id === id ? guardadoAntes : null)
  const nombre = (await read($, ficha))?.nombre
  if (!sigue() || !analisis) return
  miHistorico = historicoDe(base, analisis, miRegistro, {
    id, nombre, fin: ahora, leido: l.archivos[0]?.mtimeMs, sigue: l.sigue, archivos: tocadosTodos, antes: guardadoAntes,
  })
  await guardaHistorico($, miHistorico)
  await alDiaHistorico($)
}
async function abiertas($: any): Promise<Ficha[]> {
  const yo = await read($, ficha)
  return [...(yo ? [yo] : []), ...(await read($, otras))]
}
// Lo hecho, sin caducar (1-dic: «Lo hecho» de Cuota, por mes y por año):
// lo que traen los registros, que solo recuerdan nueve días, pasa a hecho/<id>.json, también lo de las sesiones que aún
// llevan el mod de antes. Lo escribe solo la que lleva la cuota, para que dos no escriban a la vez; las demás lo leen
async function alDiaHechos($: any, regs: Registro[]) {
  let hs = await leeHechos($)
  const yo = await read($, ficha)
  if (yo && llevaLaCuota(yo, [yo, ...(await read($, otras))])) {
    const porId = new Map(hs.map(h => [h.id, h]))
    let cambia = false
    for (const r of regs) {
      const nuevo = juntaHechos(porId.get(r.id) ?? null, r)
      if (!nuevo) continue
      await guardaHechos($, nuevo)
      porId.set(r.id, nuevo)
      cambia = true
    }
    if (cambia) hs = [...porId.values()]
  }
  await update($, hechosGuardados, () => hs)
}
// Lo de todas las sesiones para la ficha de Doc: este mes, del día 1 a hoy; esta semana de la cuota, desde que se
// renovó (con su hora); y todo
async function alDiaHistorico($: any) {
  const vivas = new Set((await abiertas($)).map(f => f.id))
  const ahora = await $.clock.now()
  const hs = await leeHistoricos($)
  const vent = ventanaSemana(await read($, cuota), await read($, global), ahora)
  const regs = await leeRegistros($)
  await update($, historico, () => esteMes(hs, ahora, vivas))
  await update($, historicoSemana, () => estaSemana(hs, regs, vent.inicio, ahora, vivas))
  await update($, historicoTodo, () => totalesDe(hs, ahora, vivas))
}
// Lo que falta en el histórico, de lo más nuevo a lo más viejo (lo que sigue de otra sesión, antes: así aquella ya no hace
// falta leerla): las sesiones de antes de que existiera, las que no lo guardan porque llevan el mod de antes, las que se
// cerraron con algo sin guardar y las borradas de las que solo queda su registro. Las abiertas con este mod guardan lo suyo
async function porLeer($: any): Promise<{ id: string; dir?: string; mtimeMs: number }[]> {
  const hs = await leeHistoricos($)
  const guardadas = new Map(hs.map(h => [h.id, h]))
  const seguidas = new Set(hs.flatMap(h => h.sigue ?? []))
  const vivas = new Set((await abiertas($)).filter(f => f.parar).map(f => f.id))
  const enDisco = await sesionesEnDisco($, await casa($))
  let registros: { name: string; kind: string; mtimeMs: number }[] = []
  try {
    registros = await $.fs.list(`${await carpeta($)}/registro`)
  } catch {
    // aún ningún registro
  }
  const conDisco = new Set(enDisco.map(s => s.id))
  const borradas = registros.filter(f => f.kind === 'file' && f.name.endsWith('.json'))
    .map(f => ({ id: f.name.slice(0, -5), mtimeMs: f.mtimeMs })).filter(s => !conDisco.has(s.id))
  return [...enDisco, ...borradas].sort((a, b) => b.mtimeMs - a.mtimeMs).filter(s => {
    const h = guardadas.get(s.id)
    return !vivas.has(s.id) && !seguidas.has(s.id.toLowerCase()) && (!h || (h.leido ?? 0) < s.mtimeMs - 60000)
  })
}
// Las lee la que lleva la cuota, mientras no trabaja y unos segundos cada medio minuto, hasta que no falte ninguna; con
// `todo`, de una vez y en cualquier sesión (el informe). Queda guardado lo que iba leyendo si se cierra a medias
let leyendo = false
let historicoCompleto = false
async function importaHistorico($: any, todo = false) {
  const yo = await read($, ficha)
  if (!yo || leyendo || (historicoCompleto && !todo)) return
  if (!todo && ((await read($, estado)) === 'trabajando' || !llevaLaCuota(yo, await abiertas($)))) return
  leyendo = true
  try {
    const t0 = await $.clock.now()
    const hs = await leeHistoricos($)
    const seguidas = new Set(hs.flatMap(h => h.sigue ?? []))
    for (const s of await porLeer($)) {
      if (seguidas.has(s.id.toLowerCase())) continue
      if (!todo && (await $.clock.now()) - t0 > 5000) return
      const l = s.dir ? await leeSesion($, s.id, s.dir, false) : null
      const an = analiza(l?.textos ?? [])
      let r: Registro | null = null
      try {
        r = JSON.parse(await $.fs.read(`${await carpeta($)}/registro/${s.id}.json`)) as Registro
      } catch {
        // una sesión que no llegó a tener el mod
      }
      const h = historicoDe(hs.find(x => x.id === s.id) ?? null, an, r, { id: s.id, fin: an.fin ?? s.mtimeMs, leido: s.mtimeMs, sigue: l?.sigue })
      await guardaHistorico($, h)
      for (const x of h.sigue ?? []) seguidas.add(x)
    }
    historicoCompleto = true
  } finally {
    leyendo = false
  }
}
// El PDF de una página, en base64, con el navegador sin ventana: Chrome, que se cierra en cuanto acaba, o Edge, que lo saca
// en unos segundos y se queda abierto hasta que lo cierra el tiempo de espera, sin dejar nada detrás. Sin ninguno, nada. El
// tiempo virtual no se nota al esperar y hace que espere a la letra: sin él, unas veces salía con la de Windows
const NAVEGADORES = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe']
async function pdfDe($: any, html: string): Promise<string | undefined> {
  const pdf = html.replace(/\.html$/, '.pdf')
  const perfil = `${(await $.env.get('TEMP')) ?? (await carpeta($))}\\d-137-pdf`
  const desde = await $.clock.now()
  for (const exe of NAVEGADORES) {
    try {
      await $.fs.stat(exe)
    } catch {
      continue
    }
    try {
      await $.process.run([exe, '--headless=new', '--disable-gpu', '--no-first-run', '--no-pdf-header-footer', '--virtual-time-budget=3000',
        `--user-data-dir=${perfil}`, `--print-to-pdf=${pdf.replace(/\//g, '\\')}`, encodeURI(`file:///${html}`)], { timeoutMs: 10000 })
    } catch {
      // el tiempo de espera: con Edge, lo normal
    }
    try {
      if ((await $.fs.stat(pdf)).mtimeMs >= desde - 2000) return ((await $.fs.read(pdf, { as: 'bytes' })) as { base64: string }).base64
    } catch {
      // sin PDF: el siguiente
    }
  }
  return undefined
}
// El informe (informe.ts): primero la versión de la que sale el PDF, y luego la página con el PDF dentro, para descargarlo
// de un clic; la página se abre sola, y esto es lo que se dice en el chat
async function informe($: any): Promise<string> {
  const hs = await leeHistoricos($)
  const ahora = await $.clock.now()
  const vivas = new Set((await abiertas($)).map(f => f.id))
  const t = totalesDe(hs, ahora, vivas)
  if (!t) return 'Aún no hay nada en el histórico.'
  const meses = mesesDe(hs, ahora, vivas)
  const ruta = `${await carpeta($)}/informe-historico.html`
  await $.fs.write(ruta, informeHtml(meses, t, ahora, { desplegado: true }))
  const pdf = await pdfDe($, ruta)
  await $.fs.write(ruta, informeHtml(meses, t, ahora, { pdf }))
  void abreArchivo($, ruta, false)
  return informeTexto(meses, t, ruta.replace(/\//g, '\\'))
}
// El resumen de un trimestre o de un año: sale solo cuando se pide, y pregunta de cuándo, si hay más de uno, y con qué aspecto,
// salvo lo que ya venga escrito detrás de la orden. Si se cierra la pregunta, no se hace. Los aspectos se preguntan enseñando cómo
// queda cada uno: resumen-muestra.tsx
const COMO_SE_PIDE = 'Sin preguntas, se pide así: `/resumen otoño panel` (o `verano 2026`, `2026`…; y el aspecto, `panel` o `consola`).'
type Pedido = { p: Periodo; aspecto: Aspecto }
async function pideResumen($: any, texto: string): Promise<Pedido | string> {
  const hs = await leeHistoricos($)
  const ahora = await $.clock.now()
  const hay = periodosDe(hs, ahora)
  let dicho = periodoDicho(texto, hs, ahora)
  let aspecto = aspectoDicho(texto)
  if (!dicho && !hay.length) return 'Aún no hay ni tres días de trabajo guardados: todavía no hay nada que resumir.'
  try {
    if (!dicho && hay.length === 1) dicho = { p: hay[0] as Periodo, hay: true }
    if (!dicho) dicho = periodoDicho(await $.ui.ask('¿De cuándo quieres el resumen?', { header: 'Periodo', options: hay.map(p => etiquetaDe(p, ahora)) }), hs, ahora)
    if (!dicho) return `No he entendido de cuándo lo quieres. ${COMO_SE_PIDE}`
    if (!dicho.hay) return `De ${nombrePeriodo(dicho.p)} no hay nada guardado.${hay.length ? ` Hay de: ${hay.map(nombrePeriodo).join(' · ')}.` : ''}`
    if (!aspecto) {
      const cartas = (['panel', 'consola'] as const).map(x => ({ nombre: ASPECTOS[x].nombre, dice: ASPECTOS[x].dice, muestra: x }))
      aspecto = aspectoDicho(await preguntaCon($, '¿Con qué aspecto?', 'Aspecto', [cartas], 'Son de muestra, con datos inventados.'))
    }
    if (!aspecto) return `No he entendido con qué aspecto lo quieres. ${COMO_SE_PIDE}`
  } catch {
    return `No he hecho el resumen. ${COMO_SE_PIDE}`
  }
  return { p: dicho.p, aspecto }
}
// Lo hace, lo deja en la carpeta del mod y lo abre en el navegador; esto es lo que se dice en el chat
async function resumen($: any, { p, aspecto }: Pedido): Promise<string> {
  const ahora = await $.clock.now()
  const [hs, regs, asignados, entregados] = await Promise.all([leeHistoricos($), leeTodo<Registro>($, 'registro'), leeAsignados($), leeEntregados($)])
  const r = cifrasDe(p, { hs, regs, asignados, entregados, ahora })
  const ruta = `${await carpeta($)}/resumen-${p.id}.html`
  await $.fs.write(ruta, await paginaDe($, r, { aspecto, ahora }))
  void abreArchivo($, ruta, false)
  const h = Math.round(r.total.h)
  return `Resumen de ${nombrePeriodo(p)}: ${h} ${h === 1 ? 'hora' : 'horas'} de Claude en ${r.total.ses} ${r.total.ses === 1 ? 'sesión' : 'sesiones'}. ` +
    `Se abre en el navegador, en historias; con «En A4», el documento, en claro o en oscuro, y «Guardar en PDF».\n${ruta.replace(/\//g, '\\')}`
}
// Escribe en la caja del mensaje donde esté el cursor, sin borrar lo que hubiera (28-oct: «que inserte ese texto
// sin borrarme lo del chat»; antes iba encima, con el modo «replace»), con un espacio a cada lado si quedaría pegado a
// otra palabra; si no la coge, lo copia
async function escribe($: any, texto: string, surface?: string) {
  let puesto = false
  try {
    const caja = await $.prompt.read()
    const antes = caja.text.slice(0, caja.cursor)
    const despues = caja.text.slice(caja.cursor)
    const t = `${antes && !/\s$/.test(antes) ? ' ' : ''}${texto}${despues && !/^\s/.test(despues) && !/\s$/.test(texto) ? ' ' : ''}`
    const r = await $.prompt.fill({ text: t, mode: 'insert' })
    puesto = r?.isFilled !== false
  } catch {
    puesto = false
  }
  if (puesto) {
    await update($, aviso, () => `Puesto en tu mensaje: ${texto.trim()}`)
    return
  }
  await copia($, texto, surface)
}
async function copia($: any, texto: string, surface?: string) {
  try {
    await $.ui.copy({ text: texto, surface })
  } catch {
    // sin portapapeles: queda en el aviso
  }
  await update($, aviso, () => `Copiado: ${texto.length > 120 ? `${texto.slice(0, 119)}…` : texto}`)
}
async function abre($: any, url: string) {
  try {
    await $.process.run(['cmd', '/c', 'start', '', url])
  } catch {
    avisa($, `No se pudo abrir ${url}`)
  }
}
// «Mods», un botón de la barra de encima del mensaje (el mod `barra`, de este repo), manda una marca a cada sesión abierta para
// que deje «/reload-plugins» escrito en su caja y lo mandes tú: la app no deja que un mod lo lance («isn't available over a
// remote connection»). Al momento y sin avisos, también si la sesión trabaja: una orden mandada a mitad de turno espera a que
// acabe. Si tienes algo escrito, no lo pisa: vuelve a probar al acabar su turno
const RECARGAR = '/reload-plugins'
let recargaPendiente = false
async function pideRecarga($: any) {
  recargaPendiente = false
  try {
    const caja = await $.prompt.read()
    if ((!caja.text.trim() || caja.text.trim() === RECARGAR) && (await $.prompt.fill({ text: RECARGAR, mode: 'replace' }))?.isFilled !== false) return
  } catch {
    // sin caja: más tarde
  }
  recargaPendiente = true
}
// Lo que dice un mensaje de otra sesión, sin el marco con el que llega («Another Claude session sent a message:
// <cross-session-message …>…</cross-session-message>»): sin quitarlo, la marca de recarga no se reconocía (28-oct)
const cuerpoDe = (texto: string) =>
  (/<cross-session-message[^>]*>\s*([\s\S]*?)\s*<\/cross-session-message>/.exec(texto)?.[1] ?? texto).trim()
// El freno de choques: si otra sesión está tocando ese archivo en su turno, esta espera (la respuesta es el { deny }) y
// aquella se entera; si no, el archivo queda apuntado en la ficha mientras dure el turno, y entre los tocados. Sin el
// freno de archivos (lo elegido al instalar, ajustes.ts), se apunta igual y no espera: el panel sigue diciendo quién
// toca lo mismo
// (si el aviso a la otra no llega, se vuelve a intentar la vez siguiente, y no se dice que se la ha avisado)
let sinAvisar = ''
async function frena($: any, x: { file_path?: string; notebook_path?: string }): Promise<{ deny: string } | null> {
  const ruta = norm(String(x.file_path ?? x.notebook_path ?? ''))
  const r = await read($, ficha)
  if (!ruta || !r) return null
  const ahora = await $.clock.now()
  const todas = await comoSeVen($)
  const mio = todas.find(o => o.id === r.id) ?? r
  const otro = todas.find(
    o => o.id !== r.id && o.estado === 'trabajando' && o.archivos.some(a => a.ruta === ruta && ahora - a.desde < RETIENE),
  )
  const nombre = nombreDe(ruta)
  if (!otro || AJUSTES.frenos !== 'los-dos') {
    await cambiaFicha($, y => ({
      ...y,
      espera: null,
      archivos: [...y.archivos.filter(a => a.ruta !== ruta), { ruta, desde: ahora }],
      tocados: [...(y.tocados ?? []).filter(t => t !== ruta), ruta].slice(-300),
    }))
    return null
  }
  const nueva = !r.espera || norm(r.espera.ruta) !== ruta
  if (nueva) {
    const original = String(x.file_path ?? x.notebook_path ?? ruta)
    await cambiaFicha($, y => ({ ...y, espera: { ruta: original, de: otro.tag, deId: otro.id, desde: ahora } }))
    await refresca($)
  }
  if (nueva || sinAvisar === ruta) {
    try {
      await escribeA($, otro.id,
        `D-137: ${nombreTag(mio.tag)} (${r.rotulo}) quiere escribir en ${nombre}, que estás tocando tú (${nombreTag(otro.tag)}). Cuando acabes con él, díselo.`)
      sinAvisar = ''
    } catch {
      // el panel ya lo cuenta
      sinAvisar = ruta
    }
  }

  return {
    deny: `D-137: ${nombreTag(otro.tag)} (${otro.rotulo}) está escribiendo en ${nombre} ahora mismo. Espera a que termine (${sinAvisar === ruta ? 'no he podido avisarle de que esperas' : 'ya le he avisado de que esperas'}) y vuelve a intentarlo después.`,
  }
}
// El freno de git: un restore, checkout, switch, stash, clean o reset --hard en un repo donde otra sesión tiene cambios
// sin commit se para una vez, con la lista; si Claude la repite en el mismo turno, tras comprobarlo, pasa
async function frenoGit($: any, orden: string): Promise<{ deny: string } | null> {
  const clave = orden.trim()
  if (avisadas.has(clave)) return null
  const quita = (s: string) => s.replace(/^["']|["']$/g, '')
  const conC = DESHACE.exec(orden)?.[1]
  const cd = /^\s*(?:cd|Set-Location|Push-Location)\s+("[^"]*"|'[^']*'|\S+)\s*(?:&&|;)/i.exec(orden)?.[1]
  const dir = conC ? quita(conC) : cd ? quita(cd) : String(await $.session.cwd())
  let raiz = ''
  let cambios = new Set<string>()
  try {
    const top = await $.process.run(['git', '-C', dir, 'rev-parse', '--show-toplevel'])
    if (top.exitCode !== 0) return null
    raiz = norm(top.stdout.trim())
    const st = await $.process.run(['git', '-C', raiz, '-c', 'core.quotePath=false', 'status', '--porcelain'])
    cambios = new Set(String(st.stdout).split(/\r?\n/).filter(Boolean).map((l: string) => {
      const p = (l.slice(3).split(' -> ').pop() ?? '').replace(/^"|"$/g, '')
      return norm(`${raiz}/${p}`)
    }))
  } catch {
    return null
  }
  const yo = await read($, ficha)
  const ajenos = (await comoSeVen($))
    .filter(f => f.id !== yo?.id)
    .map(f => ({ f, suyos: (f.tocados ?? []).filter(t => cambios.has(t)) }))
    .filter(x => x.suyos.length)
  if (!ajenos.length) return null
  avisadas.add(clave)
  const lista = ajenos
    .map(({ f, suyos }) => `${nombreTag(f.tag)} (${f.rotulo}): ${suyos.slice(0, 3).map(nombreDe).join(', ')}${suyos.length > 3 ? ` y ${suyos.length - 3} más` : ''}`)
    .join('; ')

  return {
    deny: `D-137: en este repo hay cambios sin commit de otra sesión, ${lista}. Un restore, checkout o stash se los llevaría. Comprueba con git status y git diff qué es de quién y deshaz solo lo tuyo; si de verdad hay que hacerlo así, repite la misma orden.`,
  }
}
// Lo que sigue en marcha: la ficha publica lo que corre y lo que acabó hace poco, sin la ruta de su salida
async function publicaMarcha($: any, lista: Tarea[]) {
  const limpia = (t: Tarea) => {
    const { salida: _salida, ...resto } = t
    return resto
  }
  await cambiaFicha($, f => ({ ...f, marcha: lista.filter(t => !t.fin).map(limpia), acabadas: lista.filter(t => t.fin).map(limpia) }))
}
async function apuntaTarea($: any, t: Tarea) {
  const nueva = [...(await read($, marcha)).filter(x => x.id !== t.id), t]
  await update($, marcha, () => nueva)
  await publicaMarcha($, nueva)
}
async function acabaTarea($: any, id: string, como: string) {
  const ahora = await $.clock.now()
  const lista = await read($, marcha)
  if (!lista.some(t => t.id === id && !t.fin)) return
  const nueva = lista.map(t => (t.id === id ? { ...t, fin: ahora, estado: como } : t))
  await update($, marcha, () => nueva)
  await publicaMarcha($, nueva)
}
// Para una orden o un agente de esta sesión, con la herramienta del motor, que cuando no puede lo dice en su respuesta. Si
// ya no lo tiene o ya no corre, es que acabó sin que llegara el aviso: sale igual de lo que sigue en marcha. Devuelve por
// qué no se pudo
async function paraTarea($: any, id: string): Promise<string | null> {
  let fallo = ''
  try {
    const r = await $.tool.call({ tool: 'TaskStop', task_id: id })
    if (r?.deny !== undefined) fallo = String(r.deny)
    else if (r?.isError) fallo = String(r.text ?? 'error')
  } catch (err) {
    fallo = String(err)
  }
  if (fallo && !/No task found|is not running/.test(fallo)) return fallo.replace(/<\/?tool_use_error>/g, '').slice(0, 80)
  await acabaTarea($, id, 'killed')
  return null
}
// Cada pocos segundos: la última línea de cada orden en segundo plano, los agentes que lleva el motor, y fuera lo que
// acabó hace más de dos horas
async function alDiaMarcha($: any) {
  const ahora = await $.clock.now()
  const lista = await read($, marcha)
  let cambio = false
  const nueva: Tarea[] = []
  for (const t of lista) {
    if (t.fin) {
      if (ahora - t.fin > 2 * 3600000) cambio = true
      else nueva.push(t)
      continue
    }
    let linea = t.linea
    if (t.salida) {
      try {
        linea = ultimaLinea(await $.fs.read(t.salida))
      } catch {
        // más de 4 MB, o ya no está
      }
    }
    const salio = /^\[(?:exited with code (\d+)|killed)\]$/.exec(linea ?? '')
    if (salio) {
      nueva.push({ ...t, fin: ahora, estado: salio[1] === undefined ? 'killed' : salio[1] === '0' ? 'completed' : 'failed' })
      cambio = true
      continue
    }
    if (linea !== t.linea) cambio = true
    nueva.push(linea === t.linea ? t : { ...t, linea })
  }
  // Un agente corre mientras no acabe, también el que espera a otro. Que ha acabado lo dice la lista, o que ya no esté en ella: a los
  // que la sesión esperaba, Claude Code los quita al momento (hasta el 28-dic se quedaban en marcha para siempre)
  try {
    const agentes = new Map(((await $.agent.list()) as { id: string; description: string; status: string }[]).map(g => [g.id, g]))
    const como = (id: string) => agentes.get(id)?.status ?? 'completed'
    for (const g of agentes.values()) {
      if (ACABADOS.includes(g.status)) continue
      const i = nueva.findIndex(t => t.id === g.id)
      if (!vistosAgentes.has(g.id)) vistosAgentes.set(g.id, ahora)
      if (i >= 0 && !nueva[i]?.fin) continue
      const t: Tarea = { id: g.id, que: g.description || 'Agente', tipo: 'agente', desde: vistosAgentes.get(g.id) ?? ahora }
      // si ya había acabado, un mensaje lo ha vuelto a poner en marcha: con el mismo id, y desde ahora
      if (i < 0) nueva.push(t)
      else nueva[i] = { ...t, desde: ahora }
      cambio = true
    }
    for (const t of nueva.filter(t => t.tipo === 'agente' && !t.fin && ACABADOS.includes(como(t.id)))) {
      // el que acabó sin que lo viera este mod (antes de recargarlo) no se sabe cuándo fue: se quita sin más
      const visto = vistosAgentes.delete(t.id) || agentes.has(t.id)
      nueva.splice(nueva.indexOf(t), 1, ...(visto ? [{ ...t, fin: ahora, estado: como(t.id) }] : []))
      cambio = true
    }
  } catch {
    // sin lista de agentes
  }
  if (cambio) {
    await update($, marcha, () => nueva)
    await publicaMarcha($, nueva)
  }
}
// Lo entregado: lo que crea o envía Claude, y lo que te da en el chat para abrir con «Run», salvo su trabajo interno
// (su temporal, si no lo envía, y sus transcripciones). Desde el 28-nov se guarda por la clave de la sesión
// (entregado.ts), sin tope de 30, y lo de antes de reiniciar la app sale de sus transcripciones (alDiaSesion)
async function apuntaEntrega($: any, ruta: string, tipo: 'creado' | 'enviado' | 'chat') {
  const entera = entregaDe(ruta, tipo, String(await $.session.cwd()))
  if (!entera) return
  const cuando = await $.clock.now()
  await update($, entregas, l => juntaEntregas(l, [{ ruta: entera, tipo, cuando }]))
  await guardaEntregas($)
}
// Lo entregado, a su archivo (por la clave de la sesión, en cuanto se sabe)
let entregadoDe: string | null = null
async function guardaEntregas($: any) {
  if (!claveSesion || entregadoDe !== claveSesion) return
  await guardaEntregado($, {
    clave: claveSesion, lista: await read($, entregas),
  }).catch(() => undefined)
}
// En cuanto se sabe la clave de la sesión: lo que tenía guardado, junto con lo de ahora. Si el archivo no se puede leer,
// no se escribe nada hasta que se pueda (lo vuelve a mirar el latido)
async function cargaEntregado($: any) {
  const clave = claveSesion
  if (!clave || entregadoDe === clave) return
  const g = await leeEntregado($, clave)
  if (g === null) return
  entregadoDe = clave
  if (g) {
    await update($, entregas, l => juntaEntregas(g.lista, l))
  }
  await guardaEntregas($)
}
// ---- El cierre de esta sesión, para Doc (desde la 1.7.0; cierres.ts) ----
// El que ha dejado y aún no lleva su rastro: se le pone en cuanto acaba su turno, para que cuente todo lo que hizo en él
let cierrePendiente: CierreGuardado | null = null
let acabandoCierre = false
async function dejaCierre($: any, resumen: string): Promise<void> {
  const yo = await read($, ficha)
  if (!yo) return
  const dejado = await $.clock.now()
  const c: CierreGuardado = {
    clave: claveSesion ?? yo.id, id: yo.id, tag: yo.tag, nombre: yo.nombre, rotulo: yo.rotulo, dejado, cwd: String(await $.session.cwd()), resumen, rastro: null,
  }
  await guardaCierre($, c)
  cierrePendiente = c
  await cambiaFicha($, f => ({ ...f, cierre: { estado: 'dejado', dejado, cuando: dejado, archivos: 0, commits: 0, fallos: [] } }))
}
// (lo llama el latido: unos segundos después de acabar el turno, con la conversación ya entera en el disco)
async function acabaCierre($: any) {
  const c = cierrePendiente
  if (!c || acabandoCierre || (await read($, estado)) === 'trabajando') return
  acabandoCierre = true
  try {
    await alDiaSesion($, true)
    // lo que sigue en marcha, ahora: un agente que acaba de acabar no cuenta
    await alDiaMarcha($)
    const pasosSin = vistaPasos(await read($, plan), await read($, pasos), false).filter(p => p.estado !== 'hecho').map(p => p.texto)
    const rastro = analisis ? await rastroDe($, analisis, {
      cwd: c.cwd, casa: await casa($), ahora: await $.clock.now(), marcha: await read($, marcha), pasos: pasosSin, otras: await read($, otras),
    }) : null
    // si mientras tanto ha seguido trabajando, ya no vale
    if (cierrePendiente !== c) return
    cierrePendiente = null
    await guardaCierre($, { ...c, rastro, listo: true })
  } finally {
    acabandoCierre = false
  }
}
// La sesión ha seguido trabajando después de dejarlo: ni el cierre ni lo que viera Doc valen ya
async function caducaCierre($: any) {
  const yo = await read($, ficha)
  if (!yo?.cierre) return
  cierrePendiente = null
  await cambiaFicha($, ({ cierre: _cierre, ...f }) => f)
  const c = await leeCierre($, claveSesion ?? yo.id)
  if (c && !c.viejo) await guardaCierre($, { ...c, viejo: true })
}
// Al volver a abrir la sesión, con otro id: el que dejó, si no trabajó después
async function recuperaCierre($: any) {
  if (!claveSesion || (await read($, ficha))?.cierre) return
  const c = await leeCierre($, claveSesion)
  if (!c || c.viejo || !c.listo) return
  await cambiaFicha($, f => (f.cierre ? f : { ...f, cierre: { estado: 'dejado', dejado: c.dejado, cuando: c.dejado, archivos: 0, commits: 0, fallos: [] } }))
}
// Lo que haya visto Doc en él, a la ficha: de ahí lo leen los paneles de todas
async function miraVeredicto($: any) {
  const yo = await read($, ficha)
  if (!yo?.cierre) return
  const v = await leeVeredicto($, claveSesion ?? yo.id)
  if (!v || v.de !== yo.cierre.dejado) return
  const nuevo = enFicha(v)
  if (JSON.stringify(nuevo) !== JSON.stringify(yo.cierre)) await cambiaFicha($, f => (f.cierre?.dejado === v.de ? { ...f, cierre: nuevo } : f))
}
// ---- Doc: comprueba los cierres que le dejan ----
async function miraCierre($: any, c: CierreGuardado, antes: Veredicto | null): Promise<Veredicto> {
  const ahora = await $.clock.now()
  // lo que sigue en marcha, lo de ahora mismo si la sesión sigue abierta: puede haberlo parado después
  const viva = (await leeTodas($)).find(f => f.id === c.id)
  const m = await comprueba($, { resumen: c.resumen, cwd: c.cwd, casa: await casa($), ahora, rastro: c.rastro, ...(viva ? { marcha: viva.marcha ?? [] } : {}) })
  const v = veredictoDe(c, m, ahora, antes)
  await guardaVeredicto($, v)
  return v
}
const soyDoc = async ($: any) => {
  const yo = await read($, ficha)
  return !!yo?.doc && maestraDe([yo, ...(await read($, otras))])?.id === yo.id
}
// En su latido: los que han llegado, al momento, y lo que ha visto, a los paneles; y, cuando no está trabajando, se le pasan a
// Claude, todos en un mensaje
let atendiendo = false
async function atiendeCierres($: any) {
  if (atendiendo || !(await soyDoc($))) return
  atendiendo = true
  try {
    const porDecir: { c: CierreGuardado; v: Veredicto }[] = []
    for (const { c, v } of await losCierres($, await $.clock.now())) {
      const x = v ?? (await miraCierre($, c, null))
      if (!x.dicho) porDecir.push({ c, v: x })
    }
    if (!porDecir.length || (await read($, estado)) === 'trabajando') return
    for (const { v } of porDecir) await guardaVeredicto($, { ...v, dicho: true })
    void Promise.resolve($.prompt.submit({ text: avisoDoc(porDecir) }))
      .catch(() => avisa($, `Hay ${porDecir.length === 1 ? 'un cierre comprobado' : 'cierres comprobados'}: míralo en Todas.`))
  } finally {
    atendiendo = false
  }
}
// La herramienta de Doc: volver a mirar uno, quitarle un fallo que sí explica o añadirle lo que falta
async function docMira($: any, x: Record<string, unknown>): Promise<string> {
  const sesion = typeof x.sesion === 'string' ? x.sesion.trim() : ''
  const pegado = typeof x.resumen === 'string' ? x.resumen.trim() : ''
  const ahora = await $.clock.now()
  if (!sesion) {
    if (!pegado) return 'Falta `sesion`, el nombre de la que dejó el cierre, o `resumen`, un cierre pegado a mano.'
    return resultado('Ese cierre', await comprueba($, { resumen: pegado, cwd: String(await $.session.cwd()), casa: await casa($), ahora, rastro: null }), false)
  }
  const liso = (s: string) => s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()
  const cierres = await losCierres($, ahora, true)
  const suyo = [...cierres].reverse().find(({ c }) => [c.nombre, c.rotulo, c.clave, c.id].some(n => n && liso(n) === liso(sesion)))
    ?? [...cierres].reverse().find(({ c }) => !!liso(sesion) && liso(`${c.nombre} ${c.rotulo}`).includes(liso(sesion)))
  if (!suyo) {
    return `No hay ningún cierre de «${sesion}».${cierres.length ? ` Los que hay: ${cierres.slice(-10).map(({ c }) => `«${c.nombre || c.rotulo}»`).join(', ')}.` : ''}`
  }
  const { c, v } = suyo
  const antes: Veredicto = v ?? { clave: c.clave, de: c.dejado, cuando: ahora, archivos: 0, commits: 0, fallos: [], aclarados: [], puestos: [], mira: [] }
  const quita = (Array.isArray(x.aclarado) ? x.aclarado : []) as { fallo?: unknown; por?: unknown }[]
  const aclarados = quita.flatMap(a => {
    const fallo = antes.fallos[Number(a?.fallo) - 1]
    return fallo && typeof a.por === 'string' && a.por.trim() ? [{ fallo, por: a.por.trim().slice(0, 200) }] : []
  })
  const falta = (Array.isArray(x.falta) ? x.falta : []).map(f => String(f).trim().slice(0, 200)).filter(Boolean)
  const nuevo = await miraCierre($, c, { ...antes, aclarados: [...antes.aclarados, ...aclarados], puestos: [...new Set([...antes.puestos, ...falta])], dicho: true })
  return resultado(quienDe(c), nuevo, true)
}
// Los pasos que publica la ficha: los hechos y el total, del plan (o de los hitos sueltos)
async function publicaPasos($: any) {
  const l = vistaPasos(await read($, plan), await read($, pasos), (await read($, estado)) === 'trabajando')
  const n: [number, number] = [l.filter(p => p.estado === 'hecho').length, l.length]
  await cambiaFicha($, f => (f.pasosN?.[0] === n[0] && f.pasosN?.[1] === n[1] ? f : { ...f, pasosN: n }))
}
// Abre una ventana de PowerShell que sigue en vivo la salida de una orden en segundo plano (las órdenes en segundo plano
// no tienen terminal propia: su salida va a un archivo). La orden va codificada, para que las rutas no rompan las comillas
function base64(bytes: number[]): string {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  let s = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const [a, b, c] = [bytes[i] ?? 0, bytes[i + 1] ?? 0, bytes[i + 2] ?? 0]
    const n = (a << 16) | (b << 8) | c
    s += abc[(n >> 18) & 63]! + abc[(n >> 12) & 63]! + (i + 1 < bytes.length ? abc[(n >> 6) & 63]! : '=') + (i + 2 < bytes.length ? abc[n & 63]! : '=')
  }
  return s
}
function powershellCodificado(orden: string): string {
  const bytes: number[] = []
  for (let i = 0; i < orden.length; i += 1) {
    const c = orden.charCodeAt(i)
    bytes.push(c & 255, c >> 8)
  }
  return base64(bytes)
}
async function sigueSalida($: any, t: Tarea) {
  if (!t.salida) return
  const q = (s: string) => s.replace(/'/g, "''")
  const orden = `$host.UI.RawUI.WindowTitle = 'D-137 · ${q(t.que.slice(0, 60))}'; Get-Content -LiteralPath '${q(t.salida)}' -Wait -Tail 60`
  try {
    await $.process.run(['cmd', '/c', 'start', '', 'powershell', '-NoExit', '-EncodedCommand', powershellCodificado(orden)])
  } catch {
    avisa($, 'No se pudo abrir la terminal de esa orden.')
  }
}

// Abre lo entregado: su carpeta, con el archivo marcado, o el archivo en su programa. Con su programa, el código se
// ejecuta (en este PC, un .py va a py.exe y un .js a WScript): lo que no sea un documento, una imagen o un sonido se
// abre en VS Code o, sin él, en el Bloc de notas. Por PowerShell y codificado: explorer.exe /select quiere las comillas
// alrededor de la ruta, no del argumento entero, y una ruta con espacios las rompería
const DOCUMENTO = /\.(html?|pdf|md|txt|csv|docx?|xlsx?|pptx?|jpe?g|png|gif|webp|avif|svg|bmp|tiff?|heic|mp4|mov|mkv|webm|avi|mp3|wav|flac|m4a|ogg|aiff?)$/i
// Lo que Claude te dio en el chat (comoRun) se abre como con su «Run»: explorer.exe con la ruta (un .cmd, se ejecuta)
async function abreArchivo($: any, ruta: string, carpeta: boolean, comoRun = false) {
  const r = `'${ruta.replace(/\//g, '\\').replace(/'/g, "''")}'`
  const abrir = carpeta
    ? `Start-Process explorer.exe -ArgumentList ('/select,"' + $r + '"')`
    : comoRun
    ? `Start-Process explorer.exe -ArgumentList ('"' + $r + '"')`
    : DOCUMENTO.test(ruta)
      ? 'Invoke-Item -LiteralPath $r'
      : "$c = Get-Command code -ErrorAction SilentlyContinue; $e = if ($c) { Join-Path (Split-Path (Split-Path $c.Source)) 'Code.exe' } else { '' }; " +
        "if ($e -and (Test-Path $e)) { Start-Process $e -ArgumentList ('\"' + $r + '\"') } else { Start-Process notepad.exe -ArgumentList ('\"' + $r + '\"') }"
  const orden = `$r = ${r}; if (-not (Test-Path -LiteralPath $r)) { exit 3 }; ${abrir}`
  try {
    const x = await $.process.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', powershellCodificado(orden)])
    if (x.exitCode === 3) avisa($, `Ya no está: ${nombreDe(ruta)}`)
    else if (x.exitCode !== 0) avisa($, `No se pudo abrir ${nombreDe(ruta)}`)
  } catch {
    avisa($, `No se pudo abrir ${nombreDe(ruta)}`)
  }
}

// Lo que hacen los botones del panel
function acciones($: any): Acciones {
  const pon = (k: keyof Datos['ui'], v: unknown) => {
    // cualquier otra pulsación cancela un «Cerrar» a medio confirmar
    if (k !== 'confirma') void update($, confirma, () => '')
    switch (k) {
      case 'pestana':
        void update($, pestana, () => v as Pestana)
        void update($, aviso, () => '')
        void cierraAlIrse($)
        void apuntaPestana($, v as Pestana)
        break
      case 'abiertos': void update($, abiertos, () => v as Record<string, boolean>); break
      case 'repoSel': void update($, repoSel, () => v as string | null); break
      case 'elegida': void update($, elegida, () => v as string | null); break
      case 'filtro': void update($, filtro, () => String(v)); break
      case 'tocaSel': void update($, tocaSel, () => v as string | null); break
      case 'tocaPaso': void update($, tocaPaso, () => Number(v) || 0); break
      case 'elecciones': void update($, elecciones, () => v as Record<string, number>); break
      case 'mandadas': void update($, mandadas, () => v as Record<string, Mandada>); break
      case 'vistos': void update($, vistos, () => v as string[]); break
      case 'marchaVista': void update($, marchaVista, () => String(v)); break
      case 'marchaTipo': void update($, marchaTipo, () => String(v)); break
      case 'cuandoModo': void update($, cuandoModo, () => String(v)); break
      case 'diaModo': void update($, diaModo, () => String(v)); break
      case 'unidad': void update($, unidad, () => String(v)); break
      case 'periodo': void update($, periodo, () => String(v)); break
      case 'diaPeriodo': void update($, diaPeriodo, () => String(v)); break
      case 'entregadoPeriodo':
        // otro periodo, la lista vuelve arriba
        void update($, entregadoPeriodo, () => String(v))
        void update($, entregadoDesde, () => 0)
        break
      case 'entregadoDesde': void update($, entregadoDesde, () => Math.max(0, Number(v) || 0)); break
      case 'semanaMedia': void update($, semanaMedia, () => String(v)); break
      case 'semanaCifras': void update($, semanaCifras, () => v === true); break
      // la siguiente a la que hay ahora, no a la que había al dibujar: dos clics seguidos son dos pasos
      case 'semanaVista': void update($, semanaVista, siguienteVista); break
      case 'barraPortales': void read($, otraCuenta).then((o: OtraCuenta | null) => update($, barraPortales, (x: string) => siguienteBarra(x, !!o))); break
      case 'horaSel': void update($, horaSel, () => v as { fila: string; hora: number } | null); break
      case 'confirma': void update($, confirma, () => String(v)); break
      default: break
    }
  }
  const manda = async (f: Ficha) => {
    const d = await datos($, 0)
    const decs = decisionesDe(f)
    const texto = respuestaDe(d, f, decs)
    const yo = await read($, ficha)
    try {
      // la de esta sesión, como mensaje suyo (sin el «The d-137 plugin sent a message:» que le pone delante la app), y
      // fuera del panel ya, aunque Claude esté trabajando y la respuesta espere su turno (28-oct)
      if (f.id === yo?.id) {
        await $.prompt.submit({ text: `${RESPUESTA}: ${texto}`, asUser: true })
        await quitaDecisiones($)
      } else await escribeA($, f.id, `${MARCA}${texto}`)
    } catch {
      avisa($, `No se pudo mandar a ${nombreTag(f.tag)}: cópialo y pégalo allí.`)
      await copia($, texto)
      return
    }
    const ahora = await $.clock.now()
    const elegidas = decs.map((dec, i) => {
      const k = d.ui.elecciones[`${f.id}#${i}`]
      const otra = (TEXTOS[`${f.id}#${i}`] ?? '').trim()
      if (k === -1 && otra) return `Otra: ${otra}`
      const j = typeof k === 'number' && k >= 0 ? k : dec.recomendada
      return `${letra(j)}) ${dec.opciones[j] ?? ''}`
    })
    await update($, mandadas, m => ({ ...m, [f.id]: { texto, cuando: ahora, decisiones: decs, elegidas, turno: f.turno } }))
    await update($, elecciones, e => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith(`${f.id}#`))))
    await update($, tocaSel, () => null)
    await update($, tocaPaso, () => 0)
    await update($, aviso, () => `Mandado a ${conRotulo(f)}: «${texto}»`)
  }
  return {
    ui: (k, v) => pon(k, v),
    alterna: clave => {
      void update($, confirma, () => '')
      // plegar o desplegar «Entregado» lleva su lista arriba
      if (clave === 'entregado') void update($, entregadoDesde, () => 0)
      void (async () => {
        await update($, abiertos, a => ({ ...a, [clave]: !(a[clave] ?? DESPLEGADOS.includes(clave)) }))
        if (clave === 'selector' && (await read($, abiertos)).selector) await alDiaReparto($)
      })()
    },
    // El personaje que se elige en el selector (selector.tsx): se guarda como el de esta sesión, aunque lo tenga otra
    // (5-nov: el selector no lo impide, solo lo cuenta)
    eligePersonaje: tag => {
      void (async () => {
        const yo = await read($, ficha)
        if (!yo || !TAGS.includes(tag)) return
        if (!claveSesion) {
          avisa($, 'Aún no sé el código de esta sesión: vuelve a probar en un momento.')
          return
        }
        const ahora = await $.clock.now()
        const a = (await leeAsignado($, claveSesion)) ?? { clave: claveSesion, tag, desde: ahora, ids: [yo.id] }
        await guardaAsignado($, { ...a, tag, desde: a.tag === tag ? a.desde : ahora, elegido: ahora, ...(yo.nombre ? { nombre: yo.nombre } : {}) })
        await update($, abiertos, ab => ({ ...ab, selector: false }))
        await cambiaFicha($, f => ({ ...f, tag }))
        const doc = await soyDoc($)
        await update($, aviso, () => (doc ? `Cuando esta sesión deje de ser Doc, será ${nombreTag(tag)}.` : `Esta sesión es ahora ${nombreTag(tag)}.`))
        await alDiaReparto($)
      })()
    },
    copia: (texto, surface) => {
      void copia($, texto, surface)
    },
    escribe: (texto, surface) => {
      void escribe($, texto, surface)
    },
    abreSesion: f => {
      void (async () => {
        const yo = await read($, ficha)
        if (f.id === yo?.id) avisa($, 'Es esta misma sesión.')
        else {
          if (!enlaceDeFicha(f)) ESCRITORIO = await idsEscritorio($)
          const url = enlaceDeFicha(f)
          if (url) await abre($, url)
          else avisa($, `No encuentro el enlace de ${nombreTag(f.tag)}: ábrela desde la barra de la app.`)
        }
      })()
    },
    abreRuta: (ruta, comoRun) => {
      void abreArchivo($, ruta, false, comoRun === true)
    },
    abreCarpeta: ruta => {
      void abreArchivo($, ruta, true)
    },
    avisa: (f, texto) => {
      void (async () => {
        try {
          await escribeA($, f.id, texto)
          await update($, aviso, () => `Avisado ${conRotulo(f)}.`)
        } catch {
          avisa($, `No se pudo avisar a ${nombreTag(f.tag)}.`)
        }
      })()
    },
    // «Pasárselo»: lo que no cuadra de su cierre, a la sesión que lo dejó, como mensaje de la persona, que es quien lo pulsa
    pasaCierre: f => {
      void (async () => {
        const lista = f.cierre ? listaDe(f.cierre) : ''
        if (!lista) return
        try {
          if (f.id === (await read($, ficha))?.id) await $.prompt.submit({ text: pideArreglo(lista), asUser: true })
          else await escribeA($, f.id, `${FALLOS}${lista}`)
          await update($, aviso, () => `Pasado a ${conRotulo(f)}: cuando lo arregle, volverá a dejar su cierre.`)
        } catch {
          avisa($, `No le ha llegado a ${nombreTag(f.tag)}: cópialo y pégalo allí.`)
          await copia($, pideArreglo(lista))
        }
      })()
    },
    elige: (id, i, k) => {
      void (async () => {
        await update($, elecciones, e => ({ ...e, [`${id}#${i}`]: k }))
        await update($, tocaPaso, () => i + 1)
      })()
    },
    texto: (clave, valor) => {
      TEXTOS[clave] = valor
    },
    manda: f => {
      void manda(f)
    },
    mandaTodo: () => {
      void (async () => {
        for (const f of pendientesDe(await datos($, 0)).pendientes) await manda(f)
      })()
    },
    desmanda: id => {
      void (async () => {
        await update($, mandadas, m => Object.fromEntries(Object.entries(m).filter(([k]) => k !== id)))
        await update($, tocaSel, () => id)
        await update($, tocaPaso, () => 0)
      })()
    },
    // Cerrar una sesión parada es archivarla en la app (se puede recuperar desde «Archivadas»): el primer clic solo
    // pregunta, y solo «Sí, cerrar» la cierra; la pregunta se cancela sola a los seis segundos
    cierra: (f, seguro) => {
      void (async () => {
        const clave = `cerrar-${f.id}`
        if (!seguro || (await read($, confirma)) !== clave) {
          await update($, confirma, () => clave)
          $.clock.after(6000, () => {
            void update($, confirma, c => (c === clave ? '' : c))
          })
          return
        }
        await update($, confirma, () => '')
        if (!enlaceDeFicha(f)) ESCRITORIO = await idsEscritorio($)
        const id = enlaceDeFicha(f)?.split('/').pop()
        if (!id) {
          avisa($, `${nombreTag(f.tag)} aún no tiene enlace: ciérrala desde la app.`)
          return
        }
        try {
          const r = await $.mcp.call('ccd_session_mgmt', 'archive_session', { session_id: id, reason: `D-137: ${conRotulo(f)}, parada sin tarea` })
          const texto = ((r?.content ?? []) as { type: string; text?: string }[]).map(c => c.text ?? '').join(' ').trim()
          await update($, aviso, () => (r?.isError ? `No se pudo cerrar ${nombreTag(f.tag)}: ${texto}` : `${conRotulo(f)}, archivada (se recupera desde «Archivadas»).`))
        } catch (err) {
          await update($, aviso, () => `No se pudo cerrar ${nombreTag(f.tag)} desde aquí: ciérrala en la app. (${String(err).slice(0, 80)})`)
        }
      })()
    },
    visto: ids => {
      void update($, vistos, v => [...v, ...ids.filter(x => !v.includes(x))].slice(-300))
    },
    lanza: que => {
      if (que.startsWith('salida:')) void $.process.run(['notepad.exe', que.slice(7)]).catch(() => undefined)
    },
    // Limpiar los pasos: fuera los hechos; si no queda ninguno por hacer, el plan entero
    limpiaPasos: () => {
      void (async () => {
        const pl = await read($, plan)
        const ps = await read($, pasos)
        const hechos = new Set(ps.filter(p => p.hito && p.hasta).map(p => p.texto))
        const queda = pl.filter(x => !hechos.has(x))
        // con un paso en marcha, se quedan los que faltan; si no, la lista entera se va
        const vivo = ps.some(p => p.hito && !p.hasta)
        await update($, plan, () => (vivo ? queda : []))
        await update($, pasos, l => l.filter(p => !(p.hito && (p.hasta || !vivo))))
        await publicaPasos($)
      })()
    },
    // Limpiar lo acabado: lo de esta sesión sale de su lista; lo de las demás, de la vista (como «Visto»)
    limpiaAcabadas: ids => {
      void (async () => {
        const nueva = (await read($, marcha)).filter(x => !x.fin)
        await update($, marcha, () => nueva)
        await publicaMarcha($, nueva)
        await update($, vistos, v => [...v, ...ids.filter(x => !v.includes(x))].slice(-300))
      })()
    },
    verSalida: t => {
      void sigueSalida($, t)
    },
    prueba: texto => {
      void update($, aviso, () => texto)
    },
    // Parar una orden o un agente: de esta sesión, aquí; de otra, se le pide a ella. Pide confirmarlo
    para: (t, seguro, f) => {
      void (async () => {
        const clave = `parar-${t.id}`
        if (!seguro || (await read($, confirma)) !== clave) {
          await update($, confirma, () => clave)
          $.clock.after(6000, () => {
            void update($, confirma, c => (c === clave ? '' : c))
          })
          return
        }
        await update($, confirma, () => '')
        if (f) {
          try {
            await escribeA($, f.id, `${PARA}${t.id} ${await $.session.id()}`)
            await update($, aviso, () => `Pedido a ${conRotulo(f)} que pare «${t.que}».`)
          } catch {
            await update($, aviso, () => `No se pudo avisar a ${nombreTag(f.tag)}: para «${t.que}» desde su sesión.`)
          }
          return
        }
        const fallo = await paraTarea($, t.id)
        await update($, aviso, () => (fallo ? `No se pudo parar «${t.que}»: ${fallo}` : `Parada: ${t.que}`))
      })()
    },
  }
}

async function datos($: any, cols: number, surface = 'desktop'): Promise<Datos> {
  const [est, lista, loHecho, t0, t1, msg, yo, resto, cu, tareas, dado, regs, glo, pl, his, rep, hisS, hisT] = await Promise.all([
    read($, estado), read($, pasos), read($, hecho), read($, inicio), read($, fin), read($, aviso),
    read($, ficha), read($, otras), read($, cuota), read($, marcha), read($, entregas), read($, registros),
    read($, global), read($, plan), read($, historico), read($, reparto), read($, historicoSemana), read($, historicoTodo),
  ])
  const [pe, ab, rs, el, fi, ts, tp, ec, md, vi, mv, mt, cm, dm, un, cf, pr] = await Promise.all([
    read($, pestana), read($, abiertos), read($, repoSel), read($, elegida), read($, filtro), read($, tocaSel),
    read($, tocaPaso), read($, elecciones), read($, mandadas), read($, vistos), read($, marchaVista), read($, marchaTipo),
    read($, cuandoModo), read($, diaModo), read($, unidad), read($, confirma), read($, periodo),
  ])
  const [cla, dp, hs, ep, ed, sm, sc, hg, sv, bp, oc] = await Promise.all([read($, claves), read($, diaPeriodo), read($, horaSel),
    read($, entregadoPeriodo), read($, entregadoDesde), read($, semanaMedia), read($, semanaCifras), read($, hechosGuardados), read($, semanaVista),
    read($, barraPortales), read($, otraCuenta)])
  const ui: Datos['ui'] = {
    pestana: pe, abiertos: ab, repoSel: rs, elegida: el, filtro: fi, tocaSel: ts, tocaPaso: tp, elecciones: ec,
    mandadas: md, vistos: vi, marchaVista: mv, marchaTipo: mt, cuandoModo: cm, diaModo: dm, unidad: un, confirma: cf,
    periodo: pr, diaPeriodo: dp, entregadoPeriodo: ep, entregadoDesde: ed, semanaMedia: sm, semanaCifras: sc, semanaVista: sv, barraPortales: bp, horaSel: hs, textos: TEXTOS,
  }
  return {
    ahora: await $.clock.now(), cols, surface, yo: yo && comoDoc(yo, maestraDe([yo, ...resto])), otras: resto, est, pasos: lista, t0, t1, hecho: loHecho, entregas: dado,
    marcha: tareas, cuota: cu, global: glo, otraCuenta: oc, registros: regs, historico: his, historicoSemana: hisS,
    historicoTodo: hisT, reparto: rep, plan: pl, aviso: msg, ui,
    claves: cla, hechos: hg,
  }
}
// El id con el que corre la sesión y cuándo se abrió su ficha: los cambia /clear, que sigue con otro id y sin session.start
let idSesion = ''
let arranque = 0
// Lo de cada vez que la sesión corre con un id: su ficha (la de ese id, si la había, o una nueva), su personaje, su
// registro y lo que sale de sus transcripciones. Lo llaman session.start y, tras /clear, reabre, con la ficha de antes
// (`hereda`): es la misma sesión de la app, con su personaje, su nombre y su enlace, y su clave, que no cambia
async function arranca($: any, hereda?: { ficha: Ficha; clave: string | null }) {
  const id = await $.session.id()
  const ahora = await $.clock.now()
  idSesion = id
  arranque = ahora
  let r = await read($, ficha)
  if (!r || r.id !== id) {
    const todas = await leeTodas($)
    const mia = todas.find(x => x.id === id)
    if (mia) r = mia
    else if (hereda) {
      const h = hereda.ficha
      r = {
        id, tag: h.tag, nombre: h.nombre, rotulo: h.rotulo, ...(h.propio ? { propio: true } : {}), ...(h.enlace ? { enlace: h.enlace } : {}),
        ...(h.repo ? { repo: h.repo } : {}), desde: h.desde, latido: ahora, estado: 'esperando', turno: ahora, paso: '', toca: [],
        archivos: [], espera: null, tocados: h.tocados ?? [],
      }
    } else {
      const s = await datosSesion($)
      const nombre = s.name ?? ''
      const rotulo = rotuloDe(nombre, nombreDe(await $.session.root()))
      // sin personaje hasta saber el código de la sesión (asigna)
      r = {
        id, tag: '', nombre, rotulo, desde: ahora, latido: ahora,
        estado: 'esperando', turno: 0, paso: '', toca: [], archivos: [], espera: null,
      }
    }
  }
  const lista: Ficha = { ...r, latido: ahora, cerrada: false, v: 2, recarga: 2, parar: true, cuenta: await apuntaCuenta($) }
  await update($, ficha, () => lista)
  await guarda($, lista)
  if (hereda?.clave) {
    // la misma sesión de la app: el mismo personaje, y este id, entre los suyos
    claveSesion = hereda.clave
    const a = await leeAsignado($, hereda.clave)
    if (a && !a.ids.includes(id)) await guardaAsignado($, { ...a, ids: [...a.ids, id].slice(-30) })
  } else {
    // la clave de la sesión de antes (un proceso de reserva que se usa) ya no vale: lo elegido no iría a ella
    claveSesion = null
    asigna($, id)
  }
  try {
    miRegistro = JSON.parse(await $.fs.read(`${await carpeta($)}/registro/${id}.json`)) as Registro
  } catch {
    miRegistro = null
  }
  await alDia($)
  ESCRITORIO = await idsEscritorio($)
  await refresca($)
  void alDiaRepo($)
  void alDiaCuota($)
  void leeRegistros($).then(async l => {
    await update($, registros, () => l)
    await alDiaHechos($, l)
  })
  void alDiaClaves($)
  void llevaCuota($)
  void alDiaOtraCuenta($)
  void alDiaSesion($, true)
  void alDiaHistorico($)
  void cargaEntregado($)
}
// La clave de cada sesión (la de su enlace en la app) por cada id con que se ha abierto: una sesión que la app reabre con
// otro id, o tras /clear, deja un registro por id, y en «Por sesión» son una sola (28-nov: la misma sesión salía dos veces)
async function alDiaClaves($: any) {
  try {
    const m: Record<string, string> = {}
    for (const a of await leeAsignados($)) for (const id of a.ids ?? []) m[id] = a.clave
    await update($, claves, () => m)
  } catch {
    // sin personajes todavía
  }
}
// Tras /clear: la conversación nueva, con su id. Lo de la de antes se olvida (sus transcripciones, su registro, sus pasos y
// lo que te tocaba decidir); lo entregado y el personaje, que son de la sesión de la app, siguen. Lo llama el latido en
// cuanto ve el id nuevo (`clearPendiente`, de session.end). `generacion` sube: lo que aún lea la conversación de antes
// (alDiaSesion) ya no escribe nada al acabar
let clearPendiente = 0
let generacion = 0
// La lista con su propio scroll que tiene el ratón encima (lista.tsx), si la hay
let listaBajo: string | null = null
async function reabre($: any) {
  const antes = await read($, ficha)
  if (!antes) return
  generacion += 1
  // la de antes, cerrada: su conversación acabó
  await cambiaFicha($, x => ({ ...x, cerrada: true }))
  const clave = claveSesion
  proyecto = null
  huellaTokens = ''
  tokensCuando = 0
  ordenesVistas.clear()
  tocadosTodos.clear()
  analisis = null
  miHistorico = null
  guardadoAntes = undefined
  hito = false
  avisadas = new Set()
  cierrePendiente = null
  await update($, pasos, () => [])
  await update($, plan, () => [])
  await update($, toca, () => [])
  await update($, hecho, () => '')
  await update($, estado, () => 'esperando' as Estado)
  await arranca($, { ficha: antes, clave })
}

export const register: Register = (on, opciones) => {
  // lo elegido al instalar (qué sesiones van juntas y qué frenos): un cambio en /config vuelve a cargar el mod
  leeAjustes(opciones)
  on('session.start', async ($, e, next) => {
    // antes de leer nada, lo de la carpeta de antes, si aún no se ha copiado (fichas.ts)
    await migra($)
    await arranca($)
    await $.tool.register({ name: 'progreso', description: DESCRIPCION, inputSchema: ESQUEMA })
    await $.tool.register({ name: 'cierre', description: DESCRIPCION_CIERRE, inputSchema: ESQUEMA_CIERRE })
    await $.tool.register({ name: 'comprueba', description: DESCRIPCION_COMPRUEBA, inputSchema: ESQUEMA_COMPRUEBA })
    await $.command.register({ name: 'marty', description: 'Abre el panel «D-137», en esta sesión' })
    await $.command.register({ name: 'd-137', description: 'Abre el panel «D-137», en todas las sesiones' })
    await $.command.register({
      name: 'rotulo',
      description: 'Cambia el rótulo de esta sesión en los paneles (sin texto, vuelve a su nombre)',
      argumentHint: '[texto]',
    })
    await $.command.register({ name: 'historico', description: 'Informe por meses de todas las sesiones, también de las cerradas y las borradas' })
    await $.command.register({
      name: 'resumen',
      description: 'El resumen de un trimestre o de un año, en historias y en A4, con el aspecto que elijas',
      argumentHint: '[otoño | 2026] [panel | consola]',
    })
    void $.ui.open({ id: PANE, title: 'D-137' })
    let latidos = 0
    $.clock.every(LATIDO, () => {
      void (async () => {
        const ya = await $.clock.now()
        // tras /clear, en cuanto el id cambia (si en un minuto no cambia, nada); la marca se quita antes de esperar, para
        // que dos latidos no reabran a la vez
        const pendiente = clearPendiente
        if (pendiente) {
          clearPendiente = 0
          if ((await $.session.id()) !== idSesion) await reabre($)
          else if (ya - pendiente < 60000) clearPendiente = pendiente
        }
        await cambiaFicha($, x => ({ ...x, latido: ya }))
        latidos += 1
        // el código que llega tarde (una sesión de reserva que la app pone a trabajar): se mira una vez por latido
        if (!claveSesion && ya - arranque > SIN_CLAVE_TRAS) asigna($, idSesion, INTENTOS_CLAVE, true)
        if (latidos % 2 === 0) await alDiaMarcha($)
        await miraVeredicto($)
        await refresca($)
        void acabaCierre($).catch(() => undefined)
        void atiendeCierres($).catch(() => undefined)
        if (latidos % 10 === 0) {
          await alDia($)
          await alDiaCuota($)
          await alDiaRepo($)
          ESCRITORIO = await idsEscritorio($)
          const l = await leeRegistros($)
          await update($, registros, () => l)
          await alDiaHechos($, l)
          await alDiaClaves($)
          await cargaEntregado($)
          await llevaCuota($)
          await alDiaOtraCuenta($)
          await alDiaSesion($)
          await alDiaHistorico($)
          void importaHistorico($)
          if ((await read($, abiertos)).selector) void alDiaReparto($)
        }
      })()
    })
    void sigueVista($)
    $.clock.every(1000, () => {
      void sigueVista($)
      // (con la pregunta del resumen abierta, no: cada dibujo nuevo le cambia los botones por debajo, y la app se queda con los de antes)
      if (!preguntando()) $.ui.invalidate('ui.render')
    })

    return next(e)
  })

  // Al llamar a Doc (su skill, escrita o cargada por Claude), esta sesión es la maestra en todos los paneles; la de antes, si
  // la había, recupera su personaje
  on('skill.prompt', { skill: SKILLS.doc.nombre }, async ($, e, next) => {
    const ahora = await $.clock.now()
    await cambiaFicha($, f => ({ ...f, doc: ahora }))
    await refresca($)
    return next(e)
  })

  on('command.run', { command: 'marty' }, async $ => {
    await update($, pestana, () => 'marty' as Pestana)
    await apuntaPestana($, 'marty')
    await $.ui.open({ id: PANE, title: 'D-137' })

    return { text: 'Panel «D-137» abierto, en esta sesión.' }
  })

  on('command.run', { command: 'd-137' }, async $ => {
    await update($, pestana, () => 'doc' as Pestana)
    await apuntaPestana($, 'doc')
    await $.ui.open({ id: PANE, title: 'D-137' })

    return { text: 'Panel «D-137» abierto, en todas las sesiones.' }
  })

  on('command.run', { command: 'rotulo' }, async ($, e) => {
    const texto = e.args.trim()
    if (texto) await cambiaFicha($, x => ({ ...x, rotulo: texto, propio: true }))
    else {
      await cambiaFicha($, x => ({ ...x, propio: false }))
      await alDia($)
    }
    await refresca($)
    const ahora = await read($, ficha)

    return {
      text: texto
        ? `El rótulo de esta sesión dice ahora «${texto}».`
        : `El rótulo vuelve a salir del nombre de la sesión: «${ahora?.rotulo ?? ''}».`,
    }
  })

  // La primera vez hay que leer las sesiones que aún faltan, y eso sigue por su cuenta, fuera de la orden: el informe se
  // abre al acabar
  on('command.run', { command: 'historico' }, async $ => {
    if (!(await porLeer($)).length) return { text: await informe($) }
    $.clock.after(100, () => {
      void importaHistorico($, true)
        .then(() => informe($))
        .catch(() => avisa($, 'No se pudo hacer el informe del histórico.'))
    })

    return { text: 'Estoy leyendo las sesiones que faltan en el histórico: el informe se abre solo en cuanto acabe.' }
  })

  // El resumen: pregunta primero y, si faltan sesiones por leer, también se hace por su cuenta al acabar
  on('command.run', { command: 'resumen' }, async ($, e) => {
    const que = await pideResumen($, String(e.args ?? ''))
    if (typeof que === 'string') return { text: que }
    const falla = 'No se pudo hacer el resumen.'
    if (!(await porLeer($)).length) return { text: await resumen($, que).catch(() => falla) }
    $.clock.after(100, () => {
      void importaHistorico($, true)
        .then(() => resumen($, que))
        .catch(() => avisa($, falla))
    })

    return { text: 'Estoy leyendo las sesiones que faltan en el histórico: el resumen se abre solo en cuanto acabe.' }
  })

  // Los turnos de los subagentes también pasan por aquí (con su agentId): el estado, los pasos y el plan son del bucle
  // principal, y su gasto ya lo suma el coste de la sesión (28-oct: al empezar uno se borraban los pasos, y al
  // acabar la sesión salía como esperando a mitad de su turno)
  on('turn.start', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    const ahora = await $.clock.now()
    hito = false
    avisadas = new Set()
    const u = await uso($)
    const pl = await read($, plan)
    const previos = (await read($, pasos)).filter(p => p.hito)
    const acabado = pl.length > 0 && pl.every(x => previos.some(h => h.texto === x && h.hasta))
    if (!pl.length || acabado) {
      await update($, plan, () => [])
      await update($, pasos, () => [])
    } else {
      await update($, pasos, () => previos)
      hito = previos.some(h => !h.hasta)
    }
    await update($, estado, () => 'trabajando' as Estado)
    // Las decisiones siguen pendientes hasta que las contesta (26-oct): se quitan si este turno es su respuesta
    // desde el panel (las que contesta en el chat, al llegar su mensaje, en prompt.submit); si no, solo cuando Claude
    // manda otras, o ninguna. La respuesta se busca al principio, no en la primera letra: a lo que manda el mod sin ir
    // como suyo, la app le pone delante «The d-137 plugin sent a message:», y así no se quitaban nunca (28-oct:
    // «ya mandé la respuesta por el propio mod y siguen pendientes»)
    const respuesta = /Respuesta desde el panel D-137/.test(String((e as { text?: unknown }).text ?? '').slice(0, 300))
    // y de su ficha también, ya: si no, en Decisión (aquí y en las demás sesiones) seguían como pendientes hasta acabar el
    // turno (26-oct: «ya le mandé esto y me sigue saliendo como pendiente»)
    if (respuesta) await quitaDecisiones($)
    await update($, hecho, () => '')
    await update($, aviso, () => '')
    await update($, inicio, () => ahora)
    await apuntaGasto($, u.usd)
    await cambiaFicha($, x => ({
      ...x, estado: 'trabajando', turno: ahora, paso: '', ...(respuesta ? { toca: [], decisiones: [] } : {}), archivos: [],
    }))
    await publicaPasos($)
    await alDia($)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    const ahora = await $.clock.now()
    await update($, estado, () => 'terminado' as Estado)
    await update($, fin, () => ahora)
    const decs = await read($, toca)
    const u = await uso($)
    await update($, cuota, () => u.cuota)
    const loHecho = await read($, hecho)
    await update($, pasos, ps => ps.map(p => (p.hasta || p.hito ? p : { ...p, hasta: ahora })))
    const l = vistaPasos(await read($, plan), await read($, pasos), false)
    await cambiaFicha($, x => ({
      ...x, estado: 'esperando', turno: ahora, paso: '', toca: decs.map(d => d.titulo), decisiones: decs, archivos: [],
      espera: null, usd: u.usd ?? x.usd, contexto: u.contexto ?? x.contexto, hecho: loHecho || x.hecho,
      pasosN: [l.filter(p => p.estado === 'hecho').length, l.length],
    }))
    await apuntaGasto($, u.usd)
    await apuntaHecho($, loHecho)
    const hoy = await gastoHoy($, u.usd)
    await cambiaFicha($, x => ({ ...x, gasto: hoy }))
    // Lo que te da en el chat para abrir con «Run» (`explorer.exe "<ruta>"`), a lo entregado: solo archivos, el primero
    // del mensaje arriba (26-oct: «si se me pasa en el chat, lo tengo ahí a la vista»)
    const rutas = [...String(e.answer ?? '').matchAll(RUN)].map(m => m[1] ?? '')
    for (const ruta of [...new Set(rutas)].reverse()) await apuntaEntrega($, ruta, 'chat')
    await refresca($)
    void alDiaRepo($)
    void alDiaSesion($, true)
    const hecha = await next(e)
    // la recarga que pidió «Mods» de otra sesión cuando tenías algo escrito: otra vez, ahora
    if (recargaPendiente) {
      $.clock.after(300, () => {
        void pideRecarga($)
      })
    }
    // Con decisiones, el mensaje propone en gris «todo lo recomendado», para cogerlo con Tab
    if (decs.length) {
      Promise.resolve()
        .then(() => $.prompt.suggest({ text: 'todo lo recomendado' }))
        .catch(() => undefined)
    }

    return hecha
  })

  on('session.end', async ($, e, next) => {
    // Tras /clear la sesión sigue, con otra conversación y otro id, y sin session.start: aquí solo se apunta, y el latido,
    // que sigue con el $ de session.start (el de aquí se corta a los 1,5 s), cierra la ficha de antes y abre la del id
    // nuevo (reabre). Hasta el 28-nov, tras /clear la sesión desaparecía de los paneles de las demás
    if (e.reason === 'clear') clearPendiente = await $.clock.now()
    else await cambiaFicha($, x => ({ ...x, cerrada: true }))

    return next(e)
  })

  // La respuesta que manda el panel de otra sesión (Decisión → «Mandar a…»): si viene de este mod, con su marca, y aquí
  // hay decisiones pendientes, pasa como mensaje de la persona; si no, llega como cualquier mensaje de otra sesión
  on('session.receive', async ($, e, next) => {
    const o = e.origin as { kind: string; plugin?: string }
    const cuerpo = cuerpoDe(e.text)
    // «Mods» de otra sesión: deja la recarga escrita en la caja, ya, sin pasarle nada a Claude
    if (e.agentId === undefined && o.kind === 'peer' && (o.plugin === 'barra' || o.plugin === 'd-137') && cuerpo.startsWith(RECARGA)) {
      $.clock.after(300, () => {
        void pideRecarga($)
      })
      return { consumed: 'D-137: recarga del mod, pedida con «Mods» desde otra sesión' }
    }
    // ■ en el panel de otra sesión: se para aquí, sin pasarle nada a Claude, y solo se contesta si no se ha podido
    if (e.agentId === undefined && o.kind === 'peer' && o.plugin === 'd-137' && cuerpo.startsWith(PARA)) {
      const [id = '', quien = ''] = cuerpo.slice(PARA.length).split(/\s+/)
      $.clock.after(100, () => {
        void (async () => {
          const que = (await read($, marcha)).find(t => t.id === id)?.que ?? id
          const fallo = await paraTarea($, id)
          if (fallo && quien) await $.session.send({ to: { sessionId: quien }, text: `${NO_PARA}«${que}»: ${fallo}` })
        })().catch(() => undefined)
      })
      return { consumed: 'D-137: parar algo de esta sesión, pedido desde el panel de otra' }
    }
    if (e.agentId === undefined && o.kind === 'peer' && o.plugin === 'd-137' && cuerpo.startsWith(NO_PARA)) {
      avisa($, cuerpo.replace('D-137 · n', 'N'))
      return { consumed: 'D-137: la otra sesión no ha podido parar lo que se le pidió' }
    }
    // «Pasárselo» en el panel de otra sesión: los fallos del cierre que dejó esta, como mensaje de la persona
    if (e.agentId === undefined && o.kind === 'peer' && o.plugin === 'd-137' && cuerpo.startsWith(FALLOS) && (await read($, ficha))?.cierre) {
      const lista = cuerpo.slice(FALLOS.length).trim().slice(0, 4000)
      if (lista) {
        void $.prompt.submit({ text: pideArreglo(lista), asUser: true })
        return { consumed: 'D-137: los fallos de su cierre, pasados desde el panel de otra sesión, entran como mensaje de la persona' }
      }
    }
    const marca = cuerpo.startsWith(MARCA) ? MARCA : ''
    if (e.agentId === undefined && o.kind === 'peer' && o.plugin === 'd-137' && marca) {
      const resp = cuerpo.slice(marca.length).trim()
      const decs = await read($, toca)
      if (decs.length && resp && resp.length <= 1500) {
        // como mensaje suyo, y fuera del panel al llegar, aunque esta sesión esté trabajando y la respuesta espere su
        // turno: así deja de salir como pendiente en todas (28-oct)
        void $.prompt.submit({ text: `${RESPUESTA}: ${resp}`, asUser: true })
        await quitaDecisiones($)
        await update($, aviso, () => `Respuesta recibida desde otro panel: «${resp}»`)
        return { consumed: 'D-137: la respuesta de la persona, mandada desde el panel de otra sesión, pasa como su mensaje' }
      }
    }

    return next(e)
  })

  // El aviso de que una tarea en segundo plano ha acabado llega como un mensaje: se marca en «Activo». Y un mensaje de
  // la persona en el chat (escrito o desde el móvil; no una orden como /marty) quita del panel las decisiones pendientes,
  // como su respuesta desde Decisión (26-oct: «que no siga en el mod como pendiente si se responde en el chat»); a
  // Claude le llegan al lado, para que vuelva a mandar las que sigan sin contestar
  on('prompt.submit', async ($, e, next) => {
    if (e.origin.kind === 'task-notification') {
      for (const m of e.text.matchAll(/<task-id>\s*([^<\s]+)\s*<\/task-id>[\s\S]*?<status>\s*([^<\s]+)\s*<\/status>/g)) {
        if (m[1]) await acabaTarea($, m[1], m[2] ?? 'completed')
      }
    }
    const texto = e.text.trim()
    const suyo = (e.origin.kind === 'composer' || e.origin.kind === 'bridge') && !e.command && !e.isMeta
    if (suyo && texto && !/^[/!]/.test(texto)) {
      const decs = await read($, toca)
      if (decs.length) {
        await quitaDecisiones($)
        return next({ ...e, context: [...(e.context ?? []), quitadas(decs)] })
      }
    }

    return next(e)
  })

  on('tool.call', { tool: HERRAMIENTA }, async ($, e) => {
    const x = e as unknown as Record<string, unknown>
    const ahora = await $.clock.now()
    if (Array.isArray(x.plan)) {
      const lista = (x.plan as unknown[]).map(s => String(s).trim()).filter(Boolean).slice(0, 12).map(s => s.slice(0, 80))
      await update($, plan, () => lista)
      await update($, pasos, l => l.filter(p => !p.hito))
      hito = false
    }
    const pl = await read($, plan)
    let texto = typeof x.paso === 'string' ? x.paso.trim() : ''
    // sin paso, con un plan nuevo: empieza por el primero
    if (!texto && Array.isArray(x.plan) && pl.length) texto = pl[0] ?? ''
    if (texto) {
      const bajo = texto.toLowerCase()
      const n = /^\d+$/.test(texto) ? Number(texto) - 1
        : pl.findIndex(s => s.toLowerCase() === bajo || s.toLowerCase().startsWith(bajo) || bajo.startsWith(s.toLowerCase()))
      if (n >= 0 && n < pl.length) texto = pl[n] ?? texto
      else if (pl.length) await update($, plan, p => [...p, texto])
      hito = true
      // los pasos del plan de antes de este que Claude no dijo, hechos sin tiempo (26-oct: «no sé si están ahí
      // porque aún no están hechos o es un bug»)
      const saltados = n > 0 ? pl.slice(0, n) : []
      await update($, pasos, l => {
        const dichos = new Set(l.filter(p => p.hito).map(p => p.texto))
        const sin = saltados.filter(s => !dichos.has(s)).map((s, i) => ({ id: `hito-${ahora}-s${i}`, texto: s, desde: ahora, hasta: ahora, hito: true }))
        return [...l.map(p => (p.hito && !p.hasta ? { ...p, hasta: ahora } : p)), ...sin, { id: `hito-${ahora}`, texto, desde: ahora, hito: true }]
      })
      await cambiaFicha($, f => ({ ...f, paso: texto }))
    }
    if (typeof x.hecho === 'string') {
      await update($, hecho, () => String(x.hecho))
      // la tarea acabó: también los pasos del plan que no dijo, hechos sin tiempo
      const todo = await read($, plan)
      await update($, pasos, l => {
        const dichos = new Set(l.filter(p => p.hito).map(p => p.texto))
        const sin = todo.filter(s => !dichos.has(s)).map((s, i) => ({ id: `hito-${ahora}-h${i}`, texto: s, desde: ahora, hasta: ahora, hito: true }))
        return [...l.map(p => (p.hito && !p.hasta ? { ...p, hasta: ahora } : p)), ...sin]
      })
    }
    await publicaPasos($)
    if (Array.isArray(x.decisiones)) {
      const decs = (x.decisiones as Decision[])
        .filter(d => d && typeof d.titulo === 'string' && Array.isArray(d.opciones) && d.opciones.length > 0)
        .map(d => ({
          titulo: d.titulo, opciones: d.opciones.map(String),
          recomendada: Number.isInteger(d.recomendada) && d.recomendada >= 0 && d.recomendada < d.opciones.length ? d.recomendada : 0,
          ...(typeof d.contexto === 'string' && d.contexto.trim() ? { contexto: d.contexto.trim().slice(0, 400) } : {}),
        }))
      await update($, toca, () => decs)
      // en la ficha ya, para que salgan en Decisión sin esperar al final del turno
      await cambiaFicha($, f => ({ ...f, toca: decs.map(d => d.titulo), decisiones: decs }))
    }

    return { result: 'Panel «D-137» al día.' }
  })

  on('tool.call', { tool: HERRAMIENTA_CIERRE }, async ($, e) => {
    const resumen = String((e as unknown as { resumen?: unknown }).resumen ?? '').trim()
    if (e.agentId !== undefined) return { result: 'El cierre lo deja la propia sesión, no un subagente.' }
    if (!resumen) return { result: 'Falta el resumen: entero, desde la línea CIERRE.' }
    await dejaCierre($, resumen.slice(0, 60000))
    const m = maestraDe([await read($, ficha), ...(await read($, otras))])
    return {
      result: `${m ? 'Se lo he dejado a Doc: lo comprueba en cuanto acabes este turno, y el panel dirá si la sesión está lista o qué falta.'
        : 'Guardado. Ahora no hay ningún Doc abierto: lo comprobará en cuanto la persona lo llame, con su botón en Todas o con /d-137:doc.'} ` +
        'No cambies nada más: si lo haces, este cierre deja de valer y hay que volver a dejarlo.',
    }
  })
  on('tool.call', { tool: HERRAMIENTA_COMPRUEBA }, async ($, e) => ({ result: await docMira($, e as unknown as Record<string, unknown>) }))

  // Cada herramienta es un paso, con lo que tarda; mientras Claude no diga el suyo, la ficha enseña la última. Antes,
  // los dos frenos; después, lo que se queda en segundo plano y lo entregado
  on('tool.call', async ($, e, next) => {
    const herramienta = String(e.tool)
    // (lo que pregunta este mod no es un paso de Claude)
    if (herramienta.startsWith(SUYAS)) return next(e)
    if (next.origin.plugin === PANE) return contesta(e, next)
    const x = e as unknown as Record<string, unknown>
    if (EDITAN.includes(herramienta)) {
      const parada = await frena($, x as { file_path?: string; notebook_path?: string })
      if (parada) return parada
    }
    if (AJUSTES.frenos !== 'ninguno' && ORDENES.includes(herramienta) && DESHACE.test(String(x.command ?? ''))) {
      const parada = await frenoGit($, String(x.command))
      if (parada) return parada
    }
    if (e.agentId !== undefined) return next(e)
    const id = e.tool_use_id
    const desde = await $.clock.now()
    const texto = describe(x)
    await update($, pasos, l => [...l, { id, texto, desde }].slice(-300))
    if (!hito) {
      await cambiaFicha($, f => ({ ...f, paso: texto }))
      await publicaPasos($)
    }
    // un Write que crea el archivo (no uno que lo cambia), para el aviso de «fuera de sitio»
    const ran = await next(e)
    const hasta = await $.clock.now()
    const fallo = ran.deny !== undefined || ran.isError === true
    await update($, pasos, l => l.map(p => (p.id === id ? { ...p, hasta, fallo } : p)))
    if (!hito) await publicaPasos($)
    if (!fallo && CAMBIAN.includes(herramienta) && !ran.isReadOnly) await caducaCierre($)
    if (!fallo) {
      const salida = ran.text ?? ''
      if (ORDENES.includes(herramienta) && x.run_in_background === true) {
        const res = (ran.result ?? {}) as { backgroundTaskId?: string }
        const tarea = res.backgroundTaskId ?? /background with ID: (\w+)/.exec(salida)?.[1]
        if (tarea) {
          await apuntaTarea($, {
            id: tarea, que: texto, tipo: 'orden', desde, orden: String(x.command ?? '').slice(0, 200),
            salida: /written to: (.+?\.output)/.exec(salida)?.[1],
          })
        }
      }
      if (herramienta === 'TaskStop') await acabaTarea($, String(x.task_id ?? x.shell_id ?? ''), 'killed')
      if (herramienta === 'Write') await apuntaEntrega($, String(x.file_path ?? ''), 'creado')
      if (herramienta === 'SendUserFile' && Array.isArray(x.files)) {
        for (const f of x.files) await apuntaEntrega($, String(f), 'enviado')
      }
    }
    return ran
  })

  on('prompt.compose', async ($, e, next) => {
    const r = await next(e)
    if (!e.tools.includes(HERRAMIENTA)) return r

    return { ...r, sections: [...r.sections, { id: 'd-137:panel', text: INSTRUCCION, scope: 'session' as const }] }
  })

  // El clic en una casilla entera (toque.tsx): lo que hace cada una, guardado al pintarla
  on('ui.message', async ($, e, next) => {
    const d = e.data as { toque?: unknown; mapa?: unknown; x?: unknown; columnas?: unknown; lista?: unknown; dentro?: unknown;
      mapaTecla?: unknown } | null
    if (d && typeof d.toque === 'string') TOQUES.get(d.toque)?.()
    // el ratón entra o sale de una lista con su propio scroll (lista.tsx)
    if (d && typeof d.lista === 'string') listaBajo = d.dentro === true ? d.lista : listaBajo === d.lista ? null : listaBajo
    // una casilla de «Cuándo lo usas» (mapa.tsx): su hora sale de dónde se pulsó en su fila; otra vez la misma, la cierra
    if (d && typeof d.mapa === 'string') {
      const fila = d.mapa
      const hora = Math.max(0, Math.min(23, Math.floor((Number(d.x) / Math.max(1, Number(d.columnas) || 1)) * 24)))
      await update($, horaSel, s => (s && s.fila === fila && s.hora === hora ? null : { fila, hora }))
      $.ui.invalidate('ui.render')
    }
    // con la tarjeta de una casilla abierta, las flechas (mapa.tsx): izquierda y derecha, la hora de antes y la de después
    // (de la última de una fila a la primera de la siguiente); arriba y abajo, la fila de antes y la de después, dando la
    // vuelta: del domingo, abajo, al lunes, y al revés (1-dic)
    if (d && typeof d.mapaTecla === 'string') {
      const s = await read($, horaSel)
      const orden = s ? ORDEN_CU.find(o => o.includes(s.fila)) : undefined
      if (s && orden) {
        const i = orden.indexOf(s.fila)
        const otra = (paso: number) => orden[(i + paso + orden.length) % orden.length] as string
        const nueva = d.mapaTecla === 'up' ? { fila: otra(-1), hora: s.hora } : d.mapaTecla === 'down' ? { fila: otra(1), hora: s.hora }
          : d.mapaTecla === 'left' ? (s.hora > 0 ? { fila: s.fila, hora: s.hora - 1 } : { fila: otra(-1), hora: 23 })
            : d.mapaTecla === 'right' ? (s.hora < 23 ? { fila: s.fila, hora: s.hora + 1 } : { fila: otra(1), hora: 0 }) : null
        if (nueva) {
          await update($, horaSel, () => nueva)
          $.ui.invalidate('ui.render')
        }
      }
    }
    return next(e)
  })
  // La rueda encima de la lista desplegada de «Entregado» la mueve a ella y no al panel; en su principio o en su final, o
  // con las teclas, el panel (28-nov: «el scroll solo en medio, en la lista de archivos»)
  on('ui.scroll', { requestId: PANE }, async ($, e, next) => {
    if (listaBajo === 'entregado' && e.pointer) {
      const [pe, ab, l, per, desde] = await Promise.all([read($, pestana), read($, abiertos), read($, entregas), read($, entregadoPeriodo),
        read($, entregadoDesde)])
      if (pe === 'marty' && ab.entregado === true) {
        const periodo = ['hoy', 'semana', 'todo'].includes(per) ? per : 'todo'
        const nuevo = desplaza(desde, e.by, delPeriodo(l, periodo, await $.clock.now()).length)
        if (nuevo !== null) {
          await update($, entregadoDesde, () => nuevo)
          $.ui.invalidate('ui.render')
          return {}
        }
      }
    }
    return next(e)
  })
  // La tarjeta de una casilla de «Cuándo lo usas» se quita al pulsar cualquier otra cosa del panel (28-nov: «se
  // debería cerrar al clicar fuera, no al darle a la x»); los modos (Histórico, Año, Mes y Semana) la dejan
  on('ui.press', async ($, e, next) => {
    if (e.requestId === PANE && !/^cu-(historico|ano|mes|semana)$/.test(e.element) && (await read($, horaSel))) await update($, horaSel, () => null)
    return next(e)
  })
  // Si esa zona no carga en una superficie, se quita, y queda el botón del dibujo
  on('ui.fault', async ($, e, next) => {
    sinToque()
    $.ui.invalidate('ui.render')
    return next(e)
  })

  // Encima de la pregunta del resumen, cómo queda cada aspecto; las de Claude, como están
  on('ui.render', { component: 'AskUserQuestion' }, async ($, e, next) => encimaDe($, e, next))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    // (la terminal no pinta dibujos: su Svg deja un hueco, y sin él cada pieza sabe dibujarse con letras)
    const el = e.surface === 'terminal' ? { ...$.ui.resolve(e), Svg: undefined } : $.ui.resolve(e)
    const d = await datos($, Math.max(36, e.props.bodyColumns ?? 56), e.surface)
    // lo que hace cada zona, vaciado justo antes de volver a apuntarlo: vaciándolo antes de leer los datos, el clic que caía en ese rato se
    // perdía (hasta el 28-dic)
    TOQUES.clear()

    return panel(el, d, acciones($), cambiados)
  })
}
