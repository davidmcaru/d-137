// Prueba de D-137 (las cinco pestañas, 26-oct) con el banco de pruebas de Claude Code: las fichas de otras
// sesiones (una de los mods de antes), el choque, el freno de git, una orden en segundo plano con su progreso y su fin,
// un agente, lo entregado, las decisiones con su contexto, el registro del día, las cinco pestañas en el escritorio y
// en la terminal, Decisión con «Mandar a…» y la respuesta que llega de otro panel. Va en una copia del mod, en
// su raíz, no en el que se instala. Imprime cada árbol entre marcas («ARBOL:<nombre>») para verlo en una maqueta
import { expect, mock, test } from 'claude-code/testing'

import { leeAjustes } from './hooks/ajustes'
import {
  apunta, detalleHora, diasDeFila, gastadoDesde, horasDe, porSesion, semanaDiaADia, siguienteVentana, tocaHasta, ventanaSemana, cincoHoras, deEstaCuenta, puntosPorDolar, barraDe, deOtraCuenta, semanaPasada, siguienteBarra,
} from './hooks/calculos'
import { comprueba, leeResumen } from './hooks/comprueba'
import { delPeriodo, desdeValido, desplaza, juntaEntregas, VENTANA, visibles } from './hooks/entregado'
import { leeTranscripcion, nombreHerramienta } from './hooks/register'
import { dolares, esEsta, letra, millones } from './hooks/comun'
import { cabezaDe, marty, spriteDe } from './hooks/dibujos'
import { diaDe, esperaA, nombreTag, restoDe, rotuloDe, TAGS, horasDeOtra } from './hooks/fichas'
import { pide } from './hooks/atajos'
import { CIERRE, LLAMA_DOC, PENDIENTES } from './hooks/doc'
import { rastroDe } from './hooks/rastro'
import { anoDe, cifrasDe, etiquetaDe, nombrePeriodo, periodoDicho, periodosDe, trimestreDe } from './hooks/resumen'
import { aspectoDicho, ASPECTOS } from './hooks/resumen-pagina'
import { idsEnDiscoGuardados, menosUsado, repartoDe } from './hooks/reparto'
import { estaSemana, esteMes, historicoDe, juntaHechos, mesesDe, totalesDe } from './hooks/historico'
import { informeHtml } from './hooks/informe'
import { AZUL_SUELE, barrasCasillaSvg, colorHora, conjunta, conSuele, filaHorasSvg, lineal, porDias } from './hooks/graficas'
import { aTuRitmo, gastadoHora, linea, siguienteVista, tramos, vertical } from './hooks/semana'
import { analiza, anterioresDe, entregaDe, quitadosDe, rutasDe, tocados } from './hooks/sesion'
import { tokensDe, usoDe } from './hooks/tokens'

const CASA = 'C:/Users/prueba/.claude'
const AHORA = new Date(2026, 10, 15, 11, 0, 0).getTime()
const norma = (r: unknown) => String(r).replace(/\\/g, '/').replace(/\/$/, '')
const PANE = { title: 'D-137', isFocused: false, bodyColumns: 58, placement: 'dock', scroll: { offset: 0, bodyRows: 200 }, view: {} }

test('D-137: fichas, frenos, Activo, Decisión, Cuota y panel', { timeoutMs: 15000 }, async ($, on) => {
  const reloj = mock.clock(on, { now: AHORA })
  mock.env(on, { USERPROFILE: 'C:\\Users\\prueba' })
  const fs = new Map<string, { text: string; mtimeMs: number }>()
  const pon = (ruta: string, valor: unknown) => fs.set(ruta, { text: JSON.stringify(valor), mtimeMs: reloj.now() })
  const ficha = (id: string, extra: Record<string, unknown>) => ({
    id, desde: AHORA + 1000, latido: AHORA + 3600000, estado: 'esperando', turno: 0, paso: '', toca: [], archivos: [],
    espera: null, v: 2, ...extra,
  })
  pon(`${CASA}/sessions/100.json`, { sessionId: 'yo-123', name: 'Web - Portada nueva', hostSessionId: 'local_yo' })
  const repo = { raiz: 'c:/proyectos/mi-web', carpeta: 'mi-web', rama: 'main', sinCommit: 3 }
  const otra1 = () => ficha('otra1', {
    tag: 'Liz', nombre: 'Agenda - Agenda del año', rotulo: 'Agenda', turno: AHORA - 25 * 60000, enlace: 'claude://claude.ai/epitaxy/local_agenda',
    toca: ['¿Marco los fines de semana en gris?', '¿Subo los cambios hoy?'],
    decisiones: [
      { titulo: '¿Marco los fines de semana en gris?', opciones: ['En gris', 'Solo los domingos', 'No'], recomendada: 0,
        contexto: 'Los fines de semana se ven como el resto.' },
      { titulo: '¿Subo los cambios hoy?', opciones: ['Ya', 'Mañana, tras probarlos'], recomendada: 1 },
    ],
    repo: { raiz: 'c:/proyectos/mi-web', carpeta: 'mi-web', rama: 'main' }, gasto: 1.2, pasosN: [4, 4],
  })
  pon(`${CASA}/coordinador/otra1.json`, otra1())
  pon(`${CASA}/coordinador/otra2.json`, ficha('otra2', {
    tag: 'M-03', nombre: 'Web - Revisión de textos', rotulo: 'Web', estado: 'trabajando', turno: AHORA - 495000, recarga: true, parar: true,
    paso: 'Puliendo los textos de la portada', archivos: [{ ruta: 'c:/proyectos/mi-web/compartido.md', desde: AHORA }],
    tocados: ['c:/proyectos/mi-web/a.txt', 'c:/proyectos/mi-web/compartido.md'], repo, enlace: 'claude://claude.ai/epitaxy/local_web',
    marcha: [{ id: 'r9', que: 'Vídeo de la portada en 4K', tipo: 'orden', desde: AHORA - 192000, linea: 'fotograma 812 de 2400' },
      { id: 's1', que: 'Vite · la web en local', tipo: 'orden', desde: AHORA - 6e6, linea: 'Local: http://localhost:5173/' }],
    acabadas: [{ id: 'z1', que: 'Pruebas del formulario', tipo: 'orden', desde: AHORA - 9e5, fin: AHORA - 480000, estado: 'failed', linea: 'fallaron 2 de 31' }],
    lectura: { semana: 37, horas: 15, renuevaSemana: '2026-11-15T23:00:00.000Z', renuevaHoras: '2026-11-15T13:20:00.000Z', cuando: AHORA - 1000 },
  }))
  pon(`${CASA}/coordinador/otra3.json`, ficha('otra3', {
    tag: 'M-05', nombre: 'Datos - Informes', rotulo: 'Datos', turno: AHORA - 10380000, hecho: 'Informe mensual, hecho',
    repo: { raiz: 'c:/proyectos/datos', carpeta: 'datos', rama: 'main' }, enlace: 'claude://claude.ai/epitaxy/local_datos',
  }))
  // una ficha de los mods de antes (sin v, ni nombre, ni pasos) y una muerta
  pon(`${CASA}/coordinador/vieja.json`, { id: 'vieja', tag: 'M-01', rotulo: 'Diseño', desde: AHORA - 1e7, latido: AHORA + 3600000,
    estado: 'trabajando', turno: AHORA - 760000, paso: 'Exportando los iconos', archivos: [],
    espera: { ruta: 'c:/proyectos/mi-web/iconos/iconos.svg', de: 'M-03', desde: AHORA - 80000 } })
  pon(`${CASA}/coordinador/muerta.json`, ficha('muerta', { tag: 'Mantequillo', nombre: 'X - Muerta', rotulo: 'X', latido: AHORA - 60000 }))
  // lo de los días de antes: el registro de Agenda y la cuota de todas
  const hoy = '2026-11-15'
  pon(`${CASA}/coordinador/registro/otra1.json`, { id: 'otra1', tag: 'Liz', rotulo: 'Agenda', nombre: 'Agenda - Agenda', dias: {
    [hoy]: { usd: 2, hechos: [{ t: AHORA - 26 * 60000, texto: 'Vista semanal, terminada' }] },
    '2026-11-14': { usd: 3, hechos: [] } } })
  pon(`${CASA}/coordinador/cuota.json`, {
    ultimo: { pct: 36, cuando: AHORA - 60000, resetsAt: '2026-11-15T23:00:00.000Z' },
    dias: { [hoy]: { ini: 34, fin: 36 }, '2026-11-14': { ini: 26, fin: 34 }, '2026-11-08': { ini: 1, fin: 9 } },
    horas: { [hoy]: Array.from({ length: 24 }, (_, h) => (h >= 8 && h <= 10 ? 0.6 : 0)), '2026-11-14': Array.from({ length: 24 }, (_, h) => (h >= 10 && h <= 20 ? 0.7 : 0)) },
  })
  fs.set('C:/tmp/tasks/b123.output', { text: 'Empezando\r\x1b[32mminiatura 134 de 192\x1b[0m\r', mtimeMs: AHORA })
  // su transcripción y la de un subagente, con sus tokens: una respuesta en dos líneas (la primera, a medias), otra entera
  // y la del subagente: 1.300.030 + 2.000.010 + 10
  const linea = (id: string, t: number, u: Record<string, number>) => JSON.stringify({
    type: 'assistant', timestamp: new Date(t).toISOString(), requestId: `req_${id}`, message: { id: `msg_${id}`, usage: u } })
  const PROY = `${CASA}/projects/C--Proyectos-mi-web`
  // y sus turnos (28-oct: el bloque de 3 × 3): sigue de otra sesión, la de esta mañana (su resumen lo dice), con
  // un rato de 31 min; luego, en esta, uno que se corta mientras pregunta (15 y 11 min) y otro de 58 min, con un script que hace recortes y
  // una página, y un borrado
  const MIN = 60000
  const ts = (t: number) => new Date(t).toISOString()
  const empieza = (uuid: string, t: number) => JSON.stringify({ type: 'user', uuid, timestamp: ts(t), turnPosition: { promptIndex: 1 }, message: { content: 'hola' } })
  const fin = (uuid: string, t: number) => JSON.stringify({ type: 'system', subtype: 'stop_hook_summary', uuid, timestamp: ts(t) })
  const usa = (uuid: string, t: number, bloque: Record<string, unknown>) =>
    JSON.stringify({ type: 'assistant', uuid, timestamp: ts(t), cwd: 'C:\\Proyectos\\mi-web', message: { id: `m${uuid}`, content: [{ type: 'tool_use', ...bloque }] } })
  const vuelve = (uuid: string, t: number, id: string) => JSON.stringify({ type: 'user', uuid, timestamp: ts(t), message: { content: [{ type: 'tool_result', tool_use_id: id, content: 'ok' }] } })
  const ANTES = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee'
  fs.set(`${PROY}/${ANTES}.jsonl`, { mtimeMs: AHORA - 149 * MIN, text: [
    empieza('a0', AHORA - 3 * 3600000),
    usa('a2', AHORA - 3 * 3600000 + 12 * MIN, { id: 'r1', name: 'Read', input: { file_path: 'a.md' } }),
    linea('0', AHORA - 3 * 3600000 + 24 * MIN, { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 1000000, cache_creation_input_tokens: 0 }),
    fin('a1', AHORA - 3 * 3600000 + 31 * MIN),
  ].join('\n') })
  const resumen = `This session is being continued. If you need specific details from before compaction, read the full transcript at: C:\\Users\\prueba\\.claude\\projects\\C--Proyectos-mi-web\\${ANTES}.jsonl`
  fs.set(`${PROY}/yo-123.jsonl`, { mtimeMs: AHORA, text: [
    JSON.stringify({ type: 'user', uuid: 'r0', isCompactSummary: true, timestamp: ts(AHORA - 126 * MIN), message: { content: resumen } }),
    empieza('b0', AHORA - 125 * MIN),
    linea('1', AHORA - 2 * 3600000, { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 1200000, cache_creation_input_tokens: 100000 }),
    linea('1', AHORA - 2 * 3600000, { input_tokens: 10, output_tokens: 20, cache_read_input_tokens: 1200000, cache_creation_input_tokens: 100000 }),
    usa('b1', AHORA - 118 * MIN, { id: 'w1', name: 'Write', input: { file_path: 'web\\portada.html', content: 'x' } }),
    vuelve('b2', AHORA - 117 * MIN, 'w1'),
    usa('b3', AHORA - 110 * MIN, { id: 'q1', name: 'AskUserQuestion', input: { questions: [] } }),
    vuelve('b4', AHORA - 90 * MIN, 'q1'),
    usa('b7', AHORA - 85 * MIN, { id: 'p1', name: 'mcp__d-137__progreso', input: { decisiones: [{ titulo: '¿A?', opciones: ['x', 'y'], recomendada: 0 }, { titulo: '¿B?', opciones: ['x', 'y'], recomendada: 1 }] } }),
    usa('b5', AHORA - 80 * MIN, { id: 's1', name: 'SendUserFile', input: { files: ['C:\\tmp\\scratchpad\\Portada.jpg'] } }),
    fin('b6', AHORA - 79 * MIN),
    JSON.stringify({ type: 'user', uuid: 'c0', timestamp: ts(AHORA - 3600000), turnPosition: { promptIndex: 2 }, turnOrigin: 'human', message: { content: '1a 2: lo mío' } }),
    usa('c1', AHORA - 50 * MIN, { id: 'o1', name: 'Bash', input: { command: 'S="C:/Proyectos/mi-web/imagenes"; node "C:/Proyectos/mi-web/scripts/hacer.cjs" "$S/salida"' } }),
    vuelve('c2', AHORA - 45 * MIN, 'o1'),
    usa('c9', AHORA - 40 * MIN, { id: 'p2', name: 'mcp__d-137__progreso', input: { decisiones: [{ titulo: '¿C?', opciones: ['x', 'y'], recomendada: 0 }] } }),
    usa('c3', AHORA - 35 * MIN, { id: 'o2', name: 'PowerShell', input: { command: 'Remove-Item "C:\\Proyectos\\mi-web\\imagenes\\borrado.png"' } }),
    vuelve('c4', AHORA - 35 * MIN + 1000, 'o2'),
    usa('c6', AHORA - 22 * MIN, { id: 'r2', name: 'Read', input: { file_path: 'b.md' } }),
    usa('c10', AHORA - 20 * MIN, { id: 'p3', name: 'mcp__d-137__progreso', input: { decisiones: [{ titulo: '¿C?', opciones: ['x', 'y'], recomendada: 0 }] } }),
    linea('2', AHORA - 600000, { input_tokens: 5, output_tokens: 5, cache_read_input_tokens: 2000000, cache_creation_input_tokens: 0 }),
    usa('c7', AHORA - 9 * MIN, { id: 'ag-x', name: 'Agent', input: { description: 'Revisar la portada', prompt: 'revisa' } }),
    JSON.stringify({ type: 'user', uuid: 'c8', timestamp: ts(AHORA - 4 * MIN), message: { content: '<task-notification>\n<tool-use-id>ag-x</tool-use-id>\n<status>failed</status>\n</task-notification>' } }),
    fin('c5', AHORA - 2 * MIN),
  ].join('\n') })
  fs.set(`${PROY}/yo-123/subagents/agent-a1.jsonl`, { mtimeMs: AHORA,
    text: [JSON.stringify({ type: 'user', uuid: 's0', isSidechain: true, timestamp: ts(AHORA - 8 * MIN), message: { content: 'revisa la portada' } }),
      linea('3', AHORA - 300000, { input_tokens: 1, output_tokens: 9, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 })].join('\n') })
  fs.set(`${CASA}/projects/otro-proyecto/otra.jsonl`, { text: '', mtimeMs: AHORA })
  // lo que dejó el script mientras corría (dos recortes y una página en una carpeta hermana) y lo de antes, que no cuenta
  fs.set('C:/Proyectos/mi-web/imagenes/salida/r1.png', { text: 'png', mtimeMs: AHORA - 47 * MIN })
  fs.set('C:/Proyectos/mi-web/imagenes/salida/r2.png', { text: 'png', mtimeMs: AHORA - 46 * MIN })
  fs.set('C:/Proyectos/mi-web/imagenes/viejo.png', { text: 'png', mtimeMs: AHORA - 5 * 3600000 })
  fs.set('C:/Proyectos/mi-web/bocetos/p1.html', { text: '<p>', mtimeMs: AHORA - 48 * MIN })
  fs.set('C:/Proyectos/mi-web/scripts/hacer.cjs', { text: '//', mtimeMs: AHORA - 3 * 86400000 })

  // sin distinguir mayúsculas, como Windows (el mod pasa las rutas a minúsculas para compararlas)
  on('fs.list', (_, e: any) => {
    const dir = norma(e.path).toLowerCase()
    const out: unknown[] = []
    const dirs = new Set<string>()
    for (const [k, v] of fs) {
      if (!k.toLowerCase().startsWith(`${dir}/`)) continue
      const resto = k.slice(dir.length + 1)
      if (resto.includes('/')) dirs.add(resto.split('/')[0] as string)
      else out.push({ name: resto, kind: 'file', size: v.text.length, mtimeMs: v.mtimeMs, isLink: false })
    }
    for (const d of dirs) out.push({ name: d, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })
    return { value: out }
  })
  on('fs.stat', (_, e: any) => {
    const r = norma(e.path).toLowerCase()
    const f = [...fs].find(([k]) => k.toLowerCase() === r)?.[1]
    if (f) return { value: { kind: 'file', size: f.text.length, mtimeMs: f.mtimeMs, isLink: false } }
    if ([...fs.keys()].some(k => k.toLowerCase().startsWith(`${r}/`))) return { value: { kind: 'dir', size: 0, mtimeMs: AHORA, isLink: false } }
    throw new Error(`ENOENT ${r}`)
  })
  on('fs.read', (_, e: any) => {
    const f = fs.get(norma(e.path))
    if (!f) throw new Error(`ENOENT ${norma(e.path)}`)
    return { value: e.as === 'bytes' ? { base64: 'JVBERi0=' } : f.text }
  })
  on('fs.write', (_, e: any) => {
    fs.set(norma(e.path), { text: e.text, mtimeMs: reloj.now() })
    return { value: undefined }
  })
  on('session.id', () => ({ value: 'yo-123' }))
  on('session.root', () => ({ value: 'C:\\Proyectos\\mi-web' }))
  on('session.cwd', () => ({ value: 'C:\\Proyectos\\mi-web' }) as any)
  let semana = 37
  let usd = 1
  on('session.usage', () => ({
    value: {
      startedAt: AHORA, context: {}, cost: { usd }, rateLimits: [
        { kind: 'seven_day', percentUsed: semana, resetsAt: '2026-11-15T23:00:00.000Z' },
        { kind: 'five_hour', percentUsed: 15, resetsAt: '2026-11-15T13:20:00.000Z' },
      ],
    },
  }) as any)
  on('agent.list', () => ({ value: [{ id: 'ag1', description: 'Revisar los enlaces', type: 'general-purpose', status: 'running' }] }) as any)
  const ordenes: string[][] = []
  // Chrome, que saca el PDF de la página que hay en ese momento
  fs.set('C:/Program Files/Google/Chrome/Application/chrome.exe', { text: '', mtimeMs: AHORA })
  let impresa = ''
  on('process.run', (_, e: any) => {
    const argv = e.argv as string[]
    ordenes.push(argv)
    const aPdf = argv.find(a => a.startsWith('--print-to-pdf='))
    if (aPdf) {
      impresa = fs.get(`${CASA}/d-137/informe-historico.html`)?.text ?? ''
      fs.set(norma(aPdf.slice('--print-to-pdf='.length)), { text: 'PDF', mtimeMs: reloj.now() })
    }
    const sale = argv.includes('rev-parse') ? 'C:/Proyectos/mi-web\n'
      : argv.includes('--show-current') ? 'main\n'
        : argv.includes('status') ? ' M a.txt\n M compartido.md\n?? nuevo.txt\n' : ''
    return { value: { exitCode: 0, stdout: sale, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } } as any
  })
  on('tool.register', () => ({ value: {} }) as any)
  on('command.register', (_, e: any) => ({ value: { command: e.name } }) as any)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.invalidate', () => ({ value: undefined }) as any)
  const copiados: string[] = []
  on('ui.copy', (_, e: any) => {
    copiados.push(String(e.text))
    return { value: {} } as any
  })
  const avisos: string[] = []
  on('ui.toast', (_, e: any) => {
    avisos.push(String(e.text))
    return { value: undefined } as any
  })
  const puestos: string[] = []
  on('prompt.fill', (_, e: any) => {
    puestos.push(e.mode === 'replace' ? e.text : `${e.mode}: ${e.text}`)
    return { isFilled: true, text: e.text, cursor: e.text.length } as any
  })
  // lo que hay escrito en la caja del mensaje, y dónde está el cursor
  let caja = { text: '', cursor: 0 }
  on('prompt.read', () => ({ value: caja }) as any)
  // las órdenes que lanza el mod (la recarga de «Mods»)
  const corridas: string[] = []
  on('command.run', (_, e: any) => {
    corridas.push(String(e.command))
    return { text: '' } as any
  })
  on('prompt.suggest', () => ({ isShown: true }) as any)
  const mensajes: any[] = []
  on('session.send', (_, e: any) => {
    mensajes.push(e)
    return { isDelivered: true } as any
  })
  const enviados: string[] = []
  const contextos: string[] = []
  on('prompt.submit', (_, e: any) => {
    enviados.push(String(e.text))
    contextos.push((e.context ?? []).join('\n'))
    return { text: e.text } as any
  })
  // la lista de la app (ccd_session_mgmt): las sesiones que existen, también las archivadas; la borrada ya no está
  const APP = [
    { sessionId: 'local_agenda', title: 'Agenda - Agenda del año', isArchived: false },
    { sessionId: 'local_web', title: 'Web - Revisión de textos', isArchived: false },
    { sessionId: 'local_datos', title: 'Datos - Informes', isArchived: false },
    { sessionId: 'local_muerta', title: 'X - Muerta', isArchived: true },
    { sessionId: 'local_archivada', title: 'Vieja archivada', isArchived: true },
  ]
  on('mcp.call', (_, e: any) => ({ value: e.tool === 'list_sessions'
    ? { content: [{ type: 'text', text: JSON.stringify(APP) }], isError: false }
    : { content: [{ type: 'text', text: 'archivada' }], isError: false } }) as any)
  // el personaje de una sesión archivada (Terror) y el de una borrada (Verano), guardados por su código
  pon(`${CASA}/d-137/personajes/local_archivada.json`, { clave: 'local_archivada', tag: 'Terror', desde: AHORA - 9e8, ids: ['arch-1'] })
  pon(`${CASA}/d-137/personajes/local_borrada.json`, { clave: 'local_borrada', tag: 'Verano', desde: AHORA - 9e8, ids: ['borr-1'] })
  on('session.receive', (_, e: any) => ({ text: e.text }) as any)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e: any) => ({ turnId: e.turnId }) as any)
  on('turn.complete', (_, e: any) => ({ text: e.text ?? '' }))
  on('tool.call', (_, e: any) => (e.tool === 'TaskStop' && e.task_id === 'terco'
    ? { isError: true, result: 'Error', text: '<tool_use_error>No se deja</tool_use_error>' }
    : e.tool === 'TaskStop' && e.task_id === 'ido'
    ? { isError: true, result: 'Error', text: '<tool_use_error>No task found with ID: ido</tool_use_error>' }
    : e.run_in_background
    ? { result: { backgroundTaskId: 'b123', stdout: '', stderr: '', interrupted: false },
      text: 'Command running in background with ID: b123. Output is being written to: C:/tmp/tasks/b123.output. You will be notified when it completes.' }
    : { result: {} }) as any)
  on('prompt.compose', () => ({ sections: [] }))
  // lo de la carpeta de antes (hasta el 3-nov, coordinador): un histórico, la pestaña elegida y un PDF; y la pestaña que
  // otra sesión ya ha escrito en la nueva, que no se pisa
  pon(`${CASA}/coordinador/historico/vieja9.json`, { id: 'vieja9', nombre: 'De antes', inicio: AHORA - 1e9, fin: AHORA - 9e8, dias: {} })
  pon(`${CASA}/coordinador/vista.json`, { pestana: 'doc', t: AHORA - 5000 })
  pon(`${CASA}/d-137/vista.json`, { pestana: 'marty', t: AHORA - 1000 })
  fs.set(`${CASA}/coordinador/informe-historico.pdf`, { text: '%PDF', mtimeMs: AHORA })

  await $.session.start({ cwd: 'C:\\Proyectos\\mi-web', surface: 'desktop', isInteractive: true })
  await reloj.settle()
  // la carpeta compartida es d-137 (3-nov): lo de la de antes se copia la primera vez, antes de leer nada, sin pisar
  // lo que ya esté, con su marca; la de antes no se toca
  const leeJson = (ruta: string) => JSON.parse(fs.get(`${CASA}/${ruta}`)?.text ?? '{}')
  expect(fs.has(`${CASA}/d-137/.migrado`)).toBe(true)
  expect(leeJson('d-137/otra1.json').tag).toBe('Liz')
  expect(leeJson('d-137/registro/otra1.json').rotulo).toBe('Agenda')
  expect(leeJson('d-137/historico/vieja9.json').nombre).toBe('De antes')
  expect(leeJson('d-137/cuota.json').dias['2026-11-14'].fin).toBe(34)
  expect(leeJson('d-137/vista.json').pestana).toBe('marty')
  expect(fs.has(`${CASA}/d-137/informe-historico.pdf`)).toBe(false)
  expect(fs.has(`${CASA}/coordinador/otra1.json`)).toBe(true)
  const mia = () => JSON.parse(fs.get(`${CASA}/d-137/yo-123.json`)?.text ?? '{}')
  // su personaje, guardado por su código (5-nov): uno al azar de los que no tiene ninguna de las sesiones que
  // existen, también las archivadas (Terror); el de la borrada (Verano) queda libre. Las que ya existían se quedan con el
  // suyo: el de su última ficha, por su enlace, o por su nombre si no lo lleva (X - Muerta, Mantequillo); la vieja, sin enlace ni
  // nombre, no se apunta
  const asignado = (clave: string) => JSON.parse(fs.get(`${CASA}/d-137/personajes/${clave}.json`)?.text ?? '{}')
  expect(['local_agenda', 'local_web', 'local_datos', 'local_muerta', 'local_archivada'].map(c => asignado(c).tag)).toEqual(['Liz', 'M-03', 'M-05', 'Mantequillo', 'Terror'])
  expect(asignado('local_agenda').ids).toEqual(['otra1'])
  expect(fs.has(`${CASA}/d-137/personajes/.migrado`)).toBe(true)
  const LIBRES = TAGS.filter(t => !['Liz', 'M-03', 'M-05', 'Mantequillo', 'Terror'].includes(t))
  expect(LIBRES).toContain(mia().tag)
  expect(asignado('local_yo')).toMatchObject({ clave: 'local_yo', tag: mia().tag, ids: ['yo-123'], nombre: 'Web - Portada nueva' })
  // lo que viene marcado al instalar: juntas, las del mismo repo, y el rótulo, el nombre entero (29-oct)
  expect(mia().rotulo).toBe('Web - Portada nueva')
  expect(mia().v).toBe(2)
  expect(mia().enlace).toBe('claude://claude.ai/epitaxy/local_yo')

  await $.turn.start({ text: 'haz la portada', turnId: 't1' } as any)
  // el plan de la tarea: empieza por el primer paso; luego, el segundo por su número
  await $.tool.call({ tool: 'mcp__d-137__progreso', plan: ['Leer el encargo de la portada', 'Maquetar la portada nueva', 'Probar en el móvil'] } as any)
  expect(mia().paso).toBe('Leer el encargo de la portada')
  await reloj.advance(30000)
  await $.tool.call({ tool: 'mcp__d-137__progreso', paso: '2' } as any)
  expect(mia().paso).toBe('Maquetar la portada nueva')
  expect(mia().pasosN).toEqual([1, 3])
  // un subagente: su turno no toca el estado, los pasos ni el plan de la sesión (28-oct: al empezar uno se
  // borraban los pasos, y al acabar la sesión salía como esperando a mitad de su turno)
  await $.turn.start({ text: 'revisa la portada', turnId: 'sa1', agentId: 'ag1' } as any)
  await $.turn.complete({ turnId: 'sa1', agentId: 'ag1', answer: 'revisada', text: 'revisada', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
  await reloj.settle()
  expect(mia().estado).toBe('trabajando')
  expect(mia().paso).toBe('Maquetar la portada nueva')
  expect(mia().pasosN).toEqual([1, 3])

  // El choque: otra2 está tocando compartido.md en su turno; la espera queda con su hora
  const choque: any = await $.tool.call({ tool: 'Edit', file_path: 'C:\\Proyectos\\mi-web\\compartido.md', old_string: 'a', new_string: 'b' } as any)
  expect(JSON.stringify(choque)).toContain('D-137')
  expect(mia().espera?.desde).toBeTruthy()
  // Un archivo libre sí se escribe, queda apuntado y es una entrega
  await $.tool.call({ tool: 'Write', file_path: 'C:\\Proyectos\\mi-web\\web\\portada.html', content: 'x' } as any)
  expect(mia().tocados).toContain('c:/proyectos/mi-web/web/portada.html')
  await $.tool.call({ tool: 'SendUserFile', files: ['C:\\tmp\\scratchpad\\Portada nueva - 1 a 4.jpg'], status: 'normal' } as any)

  // El freno de git: otra2 tiene a.txt cambiado sin commit; la primera vez para, la segunda pasa
  const freno: any = await $.tool.call({ tool: 'Bash', command: 'git restore a.txt', description: 'Deshacer a.txt' } as any)
  expect(JSON.stringify(freno)).toContain('sin commit de otra sesi')
  const segunda: any = await $.tool.call({ tool: 'Bash', command: 'git restore a.txt', description: 'Deshacer a.txt' } as any)
  expect(JSON.stringify(segunda)).not.toContain('sin commit')

  // Una orden en segundo plano y el agente que lleva el motor
  await $.tool.call({ tool: 'Bash', command: 'python miniaturas.py', description: 'Miniaturas de la galería', run_in_background: true } as any)
  usd = 1.6
  semana = 37.4
  await reloj.advance(30500)
  await reloj.settle()
  const marcha = () => (mia().marcha ?? []) as any[]
  expect(marcha().find(t => t.id === 'b123')?.linea).toBe('miniatura 134 de 192')
  expect(marcha().some(t => t.id === 'ag1')).toBe(true)
  // La cuota de todas: esta sesión es la que llegó antes de las que van con el panel nuevo, y la apunta
  const cuota = () => JSON.parse(fs.get(`${CASA}/d-137/cuota.json`)?.text ?? '{}')
  expect(cuota().ultimo.pct).toBeGreaterThanOrEqual(37)

  await $.tool.call({
    tool: 'mcp__d-137__progreso', hecho: 'Enviada la portada nueva, 1 a 4',
    decisiones: [{ titulo: '¿Paso la portada a las demás páginas?', opciones: ['Sí, a todas', 'Solo al inicio'], recomendada: 1,
      contexto: 'La portada nueva está solo en el inicio.' }],
  } as any)
  await $.tool.call({ tool: 'Read', file_path: 'C:\\Proyectos\\mi-web\\x.ts' } as any)
  usd = 2
  // lo que da en el chat para abrir con «Run», a lo entregado (los archivos, no la carpeta)
  const DADO = 'listo\n\n```bash\nexplorer.exe "D:\\Demo\\it-6\\Abrir demo.cmd"\n```\n\n```bash\nexplorer.exe "D:\\Demo\\it-6"\n```'
  await $.turn.complete({ turnId: 't1', answer: DADO, text: DADO, durationMs: 60000, isAborted: false, reason: 'answer' } as any)
  await reloj.settle()
  expect(mia().toca).toEqual(['¿Paso la portada a las demás páginas?'])
  expect(mia().decisiones[0].contexto).toBe('La portada nueva está solo en el inicio.')
  expect(mia().hecho).toBe('Enviada la portada nueva, 1 a 4')
  const registro = JSON.parse(fs.get(`${CASA}/d-137/registro/yo-123.json`)?.text ?? '{}')
  expect(registro.dias[hoy].hechos[0].texto).toBe('Enviada la portada nueva, 1 a 4')
  // los dólares, a medida que suben (de 1 a 2), una sola vez aunque haya habido un subagente, y en su hora
  expect(Math.round(registro.dias[hoy].usd * 10)).toBe(10)
  expect(Math.round(registro.dias[hoy].usdH[11] * 10)).toBe(10)
  expect(registro.visto).toBe(2)
  // los tokens, de las transcripciones: cada respuesta una vez, también la del subagente, cada una en su hora
  expect(registro.tok).toBe(3300050)
  expect(registro.dias[hoy].tok).toBe(3300050)
  expect(registro.dias[hoy].tokH[9]).toBe(1300030)
  expect(registro.dias[hoy].tokH[10]).toBe(2000020)
  // y lo de toda la sesión, con la de antes (28-oct): 31 + 15 + 11 + 58 min trabajando y el rato más largo, de
  // 58; el que más tokens gastó (el último) no es el que más pesa en dólares (el primero de hoy, que escribió la caché);
  // y 6 archivos: el escrito, el enviado, los dos recortes y la página del script, y el borrado
  expect(registro.sesion).toEqual({ inicio: AHORA - 3 * 3600000, activa: 115 * MIN, maxT: 58 * MIN, maxTok: 2000020,
    maxPeso: 245110, peso: 545186, tok: 4300050, archivos: 6,
    agentes: { n: 1, tiempo: 3 * MIN, maxT: 3 * MIN, tok: 10, maxTok: 10, peso: 46, maxPeso: 46, fallidos: 1 },
    preguntas: { cuando: [AHORA - 85 * MIN, AHORA - 85 * MIN, AHORA - 40 * MIN], contestadas: 2, rec: 1, otra: 1, panel: 0 } })

  // El panel, pestaña a pestaña, en el escritorio
  let ui: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  const vuelca = async (nombre: string) => console.log(`ARBOL:${nombre}:${JSON.stringify(await ui.drawn())}`)
  // lo dibujado (botones, pastillas, etiquetas) se lee por su texto alternativo
  const textos = async () => (await ui.findAll({})).map((x: any) => [x.text, x.props?.alt].filter(Boolean).join(' ')).join(' | ')
  const tiene = async (...frases: RegExp[]) => {
    const todo = await textos()
    const faltan = frases.filter(f => !f.test(todo)).map(f => f.source)
    expect({ faltan }).toEqual({ faltan: [] })
  }
  // la ficha lleva el nombre del personaje, no su código (26-oct); arriba, solo él, y debajo, el nombre entero de la
  // sesión, y el bloque de las de su mismo repo (29-oct)
  await tiene(new RegExp(nombreTag(mia().tag)), /Web - Portada nueva/, /Pasos de la tarea/, /Ahora|En pausa|Hecho|Siguiente/, /Dimensión mi-web/, /Entregado/, /Portada nueva - 1 a 4\.jpg/)
  expect(await textos()).not.toContain(`${nombreTag(mia().tag)} · Web`)
  await vuelca('marty')
  // la pestaña Sesión lleva la cabeza del personaje de esta sesión (28-oct: «si es Verano, la de Verano») y su
  // nombre de siempre, sea cual sea el personaje
  const dentro = (svg: string) => JSON.stringify(svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')).slice(1, -1)
  expect(JSON.stringify(await ui.drawn())).toContain(dentro(cabezaDe(mia().tag).svg))
  expect(JSON.stringify(await ui.drawn())).toContain(`"alt":"Sesión"`)
  // el ojo de la ficha, a la derecha del enlace, abre el selector de su personaje (5-nov; la rejilla de fichas): los 25,
  // cada uno con cuántas sesiones lo tienen, también las archivadas (Terror) y esta; la borrada no cuenta (Verano)
  await ui.press({ key: 'ficha-ojo' })
  await reloj.settle()
  // (a esta le puede tocar el de la borrada: entonces lo tiene una)
  const libre = (tag: string) => new RegExp(`${nombreTag(tag)}: ${mia().tag === tag ? '1 sesión' : '0 sesiones'}`)
  await tiene(/Personaje de esta sesión/, /Liz: 1 sesión/, /Terror: 1 sesión/, /Mantequillo: 1 sesión/, libre('Verano'),
    new RegExp(`${nombreTag(mia().tag)}: 1 sesión`), libre('Ronin'))
  expect((await textos()).match(/: \d+ sesi(ón|ones)/g)?.length).toBe(25)
  // mientras se elige, debajo de la ficha solo el selector
  expect(await textos()).not.toMatch(/Pasos de la tarea/)
  // elegir uno que ya tiene otra (Liz, la de Agenda) se puede: se guarda por su código, el selector se cierra y la cuenta sube
  await ui.press({ key: 'sel-Liz' })
  await reloj.settle()
  expect(mia().tag).toBe('Liz')
  expect(asignado('local_yo').tag).toBe('Liz')
  expect(asignado('local_yo').elegido).toBeGreaterThan(0)
  expect(await textos()).not.toMatch(/Personaje de esta sesión/)
  await tiene(/Pasos de la tarea/, /Esta sesión es ahora Liz/)
  // el ojo lo vuelve a abrir, con Liz en dos sesiones; y se elige Mutante, que está libre (así lo que se pinta después es
  // siempre igual); la «x» lo cierra
  await ui.press({ key: 'ficha-ojo' })
  await reloj.settle()
  await tiene(/Personaje de esta sesión/, /Liz: 2 sesiones/)
  await ui.press({ key: 'sel-M-04' })
  await reloj.settle()
  expect([mia().tag, asignado('local_yo').tag]).toEqual(['M-04', 'M-04'])
  await ui.press({ key: 'ficha-ojo' })
  await reloj.settle()
  await tiene(/Liz: 1 sesión/, /Mutante: 1 sesión/)
  await vuelca('marty-selector')
  // las casillas, en una fila que se parte sola: a lo ancho del panel caben cinco; en uno estrecho (el motor da al menos
  // 36 columnas aunque tenga menos), cuatro o tres, sin cortar ninguna (revisión del 5-nov: con filas fijas de cinco, la
  // quinta se salía)
  expect((await ui.findAll({ key: 'sel-rejilla' }))[0]?.props?.flexWrap).toBe('wrap')
  const anchos = async (u: any) => (await u.findAll({})).filter((x: any) => /: \d+ sesi/.test(x.props?.alt ?? '')).map((x: any) => x.props.width)
  const ancho = (await anchos(ui))[0]
  expect((await anchos(ui)).length).toBe(25)
  expect(5 * ancho + 4 * 7).toBeLessThanOrEqual(PANE.bodyColumns * 7.9 - 48)
  await ui.unmount()
  const estrecho: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: { ...PANE, bodyColumns: 30 } } as any)
  const angosto = (await anchos(estrecho))[0]
  expect((await anchos(estrecho)).length).toBe(25)
  expect(4 * angosto + 3 * 7).toBeLessThanOrEqual(30 * 7.9 - 48)
  await estrecho.unmount()
  ui = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  await ui.press({ key: 'sel-cerrar' })
  await reloj.settle()
  expect(await textos()).not.toMatch(/Personaje de esta sesión/)
  // el ojo también lo cierra; y el aviso de lo elegido se va al cambiar de pestaña
  await ui.press({ key: 'ficha-ojo' })
  await reloj.settle()
  await tiene(/Personaje de esta sesión/)
  await ui.press({ key: 'ficha-ojo' })
  await reloj.settle()
  expect(await textos()).not.toMatch(/Personaje de esta sesión/)
  await ui.press({ key: 'tab-doc' })
  await ui.press({ key: 'tab-marty' })
  expect(await textos()).not.toMatch(/Esta sesión es ahora/)
  // la ficha desplegada (28-oct): bajo una raya, el bloque de 3 × 3 de toda la sesión: abierta desde esta mañana (3 h),
  // 1:55 h trabajando y 0:58 h la más larga; 4,30 M tokens y 2,00 M en su rato que más gastó; 2 $, 1,04 $ por hora de
  // trabajo y 0,90 $ el rato que más pesa; y, con git, lo que hay sin commit
  // desplegada de entrada (28-oct); plegada, sin el bloque
  await tiene(/Activa[ |]*1:55\u00a0h/, /3:0\d\u00a0h/, /0:58\u00a0h/, /4,30\u00a0M/, /2,00\u00a0M/, /2,00\u00a0\$/,
    /Media[ |]*1,04\u00a0\$\/h/, /0,90\u00a0\$/, /Commit[ |]*3/)
  await vuelca('marty-ficha-abierta')
  await ui.press({ key: 'pl-fichaMarty' })
  expect(await textos()).not.toMatch(/Activa/)
  // a la izquierda de plegar, el botón que copia el enlace de la sesión
  await ui.press({ key: 'ficha-enlace' })
  await reloj.settle()
  expect(copiados).toContain('claude://claude.ai/epitaxy/local_yo')
  // la carpeta de arriba a la derecha es un botón que la abre en el Explorador
  const antesCarpeta = ordenes.length
  await ui.press({ key: 'carpeta' })
  await reloj.settle()
  const abreCarpeta = ordenes.slice(antesCarpeta).find(o => o[0] === 'powershell.exe')
  const deUtf16c = (b64: string) => { const s = atob(b64); let r = ''; for (let i = 0; i + 1 < s.length; i += 2) r += String.fromCharCode(s.charCodeAt(i) | (s.charCodeAt(i + 1) << 8)); return r }
  const ordenCarpeta = deUtf16c(String(abreCarpeta?.[abreCarpeta.length - 1] ?? ''))
  expect(ordenCarpeta).toContain('c:\\proyectos\\mi-web')
  expect(ordenCarpeta).toContain(`Start-Process explorer.exe -ArgumentList ('"' + $r + '"')`)
  await ui.press({ key: 'pl-pasos' })
  await ui.press({ key: 'pl-repo' })
  // en el bloque, las del mismo repo (mi-web) y las que chocan; Datos, que está en otro repo, no
  expect((await ui.findAll({ key: 'rmo-otra3-p' })).length).toBe(0)
  await ui.pointer({ type: 'down', x: 3, y: 0, button: 'left', in: 'rsel-otra2-t' })
  await ui.pointer({ type: 'up', x: 3, y: 0, button: 'left', in: 'rsel-otra2-t' })
  await tiene(/Maquetar la portada nueva/, /Probar en el móvil/, /Trabaja en lo suyo/)
  // al acabar la tarea, también el paso que no dijo cuenta como hecho
  expect(mia().pasosN).toEqual([3, 3])
  await vuelca('marty-abierto')
  // «Limpiar», con la sesión parada, deja la lista de pasos vacía
  await ui.press({ key: 'pasos-limpiar' })
  await tiene(/Sin pasos/)
  // Entregado, plegado, solo lo último (la imagen enviada); desplegado, también la página
  await ui.press({ key: 'pl-entregado' })
  await tiene(/portada\.html/)
  await ui.press({ key: 'ent-cp-C:\\Proyectos\\mi-web\\web\\portada.html' })
  // abrir la carpeta y abrirlo van por PowerShell, con la orden codificada
  const antes = ordenes.length
  await ui.press({ key: 'ent-cr-C:\\Proyectos\\mi-web\\web\\portada.html' })
  await ui.press({ key: 'ent-ab-C:\\Proyectos\\mi-web\\web\\portada.html' })
  await reloj.settle()
  const ps = ordenes.slice(antes).filter(o => o[0] === 'powershell.exe' && o.includes('-EncodedCommand'))
  expect(ps.length).toBe(2)
  for (const o of ps) console.log(`ORDEN:${o[o.length - 1]}`)
  expect(copiados).toContain('C:\\Proyectos\\mi-web\\web\\portada.html')
  // lo que dio en el chat: el .cmd, no la carpeta; su ▷, como «Run» (explorer.exe con la ruta)
  await tiene(/Abrir demo\.cmd/)
  expect(await textos()).not.toMatch(/\| it-6 \|/)
  const antes2 = ordenes.length
  await ui.press({ key: 'ent-ab-D:\\Demo\\it-6\\Abrir demo.cmd' })
  await reloj.settle()
  const run = ordenes.slice(antes2).find(o => o[0] === 'powershell.exe')
  const deUtf16 = (b64: string) => { const s = atob(b64); let r = ''; for (let i = 0; i + 1 < s.length; i += 2) r += String.fromCharCode(s.charCodeAt(i) | (s.charCodeAt(i + 1) << 8)); return r }
  expect(deUtf16(String(run?.[run.length - 1] ?? ''))).toContain(`Start-Process explorer.exe -ArgumentList ('"' + $r + '"')`)
  await ui.press({ key: 'repo-sesion' })
  expect(ordenes.some(o => o.includes('claude://claude.ai/epitaxy/local_web'))).toBe(true)
  // el Marty de su casilla, también a su sesión
  const aWeb = () => ordenes.filter(o => o.includes('claude://claude.ai/epitaxy/local_web')).length
  const web0 = aWeb()
  await ui.press({ key: 'rmo-otra2-p' })
  await reloj.settle()
  expect(aWeb()).toBe(web0 + 1)
  // y el Trabajador de los agentes, a Activo con lo activo de ese tipo
  await ui.press({ key: 'mkp-agente-p' })
  await tiene(/Trabajador/)
  // (pulsar su filtro lo quita: lo de después lo quiere todo)
  await ui.press({ key: 't-agente' })
  await ui.press({ key: 'tab-marty' })
  // lo entregado, con sus periodos arriba (28-nov): nada se borra; con «Hoy», lo de hoy
  await ui.press({ key: 'ent-per-hoy' })
  await tiene(/Entregado/, /portada\.html/)
  await ui.press({ key: 'ent-per-todo' })
  // el Marty de la ficha, que espera una decisión («?»), lleva a sus preguntas en Decisión
  await ui.press({ key: 'ficha-ir-p' })
  await tiene(/Paloma mensajera/, /Paso la portada a las demás páginas/)
  // y se vuelve a Agenda, la que se contesta más abajo
  await ui.press({ key: 'f-otra1-p-p' })

  await ui.press({ key: 'tab-doc' })
  await tiene(/Doc/, /Sesiones · 5/, /Lo que necesita de ti/, /Bloqueo/)
  // Doc enseña el personaje de cada sesión, el guardado por su código (5-nov): Liz, la de Agenda; M-03, M-05 y el de
  // esta, Mutante, el elegido en el selector
  const arbolDoc = JSON.stringify(await ui.drawn())
  for (const tag of ['Liz', 'M-03', 'M-05', 'M-04']) expect(arbolDoc).toContain(dentro(marty(tag)))
  // delante de «N sesiones», los dos botones de Todas (5-nov): el de la izquierda escribe en la caja la skill de cierre
  // de la sesión, y el de la derecha, la de lo pendiente, que trae el mod (atajos.ts), sin mandarlas
  await ui.press({ key: 'doc-cierre' })
  await reloj.settle()
  expect(puestos.at(-1)).toBe(`insert: ${CIERRE}`)
  await ui.press({ key: 'doc-pendientes' })
  await reloj.settle()
  expect(puestos.at(-1)).toBe(`insert: ${PENDIENTES}`)
  expect(CIERRE).toBe('Usa la skill d-137:cierre: cierra la sesión.')
  expect(pide({ nombre: 'Cierre', ruta: '~/mia.md' }, 'cierra la sesión.')).toBe('Usa la skill Cierre (lee ~/mia.md): cierra la sesión.')
  // con su ficha desplegada, el bloque de todas las de este mes, del día 1 a hoy (3-nov): de momento, esta, que guarda
  // lo suyo y trae lo de la sesión de la que sigue
  await tiene(/Del 1 al 15 de nov\. · 1 sesión/, /Activa[ |]*1:55\u00a0h/, /4,30\u00a0M/, /2,00\u00a0\$/, /Archivos[ |]*6/)
  // el informe: la primera vez lee lo que falta (Agenda, de la que solo hay registro, con 5 $; las demás son de mods de antes
  // y no han gastado) y se abre al acabar; después, la página, que se abre, y una línea por mes en el chat
  const leyendo: any = await $.command.run({ command: 'historico' } as any)
  expect(String(leyendo.text)).toContain('el informe se abre solo')
  await reloj.advance(200)
  await reloj.settle()
  const informe: any = await $.command.run({ command: 'historico' } as any)
  await reloj.settle()
  expect(String(informe.text)).toContain('Histórico: 2 sesiones desde nov.\u00a02026.')
  expect(String(informe.text)).toContain('nov.\u00a02026: 7,00\u00a0$ · 4,30\u00a0M · activa 1:55\u00a0h · 6 archivos')
  expect(String(informe.text)).toContain('C:\\Users\\prueba\\.claude\\d-137\\informe-historico.html')
  expect(fs.get(`${CASA}/d-137/informe-historico.html`)?.text).toContain('Portada nueva')
  expect(fs.get(`${CASA}/d-137/informe-historico.html`)?.text).toContain('Agenda - Agenda')
  // el PDF sale de la versión con cada mes desplegado, y la página lo lleva dentro, para descargarlo de un clic (2-nov)
  const pagina = fs.get(`${CASA}/d-137/informe-historico.html`)?.text ?? ''
  expect(impresa).toContain('<section class="un-mes">')
  expect(impresa).toContain('<details open>')
  expect(pagina).toContain('size: A4 portrait')
  // el panel del total va el primero, con los meses como si fueran las sesiones; es lo único abierto en la página
  expect(pagina.split('<details open>')).toHaveLength(2)
  expect(pagina).toContain('<details open><summary><div class="fila"><div class="mes">Total</div>')
  expect(pagina).toContain('<th>Mes</th><th>Coste</th>')
  expect(impresa.indexOf('>Total<')).toBeLessThan(impresa.indexOf('<th>Sesión</th>'))
  expect(pagina).toContain(`download="Histórico de Doc ${hoy}.pdf" href="data:application/pdf;base64,JVBERi0="`)
  const aPdf = ordenes.find(o => o.some(a => a.startsWith('--print-to-pdf='))) ?? []
  expect(aPdf[0]).toBe('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  expect(aPdf).toContain('--print-to-pdf=C:\\Users\\prueba\\.claude\\d-137\\informe-historico.pdf')
  expect(aPdf).toContain('file:///C:/Users/prueba/.claude/d-137/informe-historico.html')
  await vuelca('doc')
  // la casilla entera: el clic llega de su zona (toque.tsx) con su clave
  await ui.pointer({ type: 'down', x: 3, y: 0, button: 'left', in: 'sel-otra1-t' })
  await ui.pointer({ type: 'up', x: 3, y: 0, button: 'left', in: 'sel-otra1-t' })
  await tiene(/Agenda del año/, /Contestar/)
  await vuelca('doc-elegida')
  await ui.press({ key: 'pl-sesiones' })
  await vuelca('doc-abierto')
  // una parada no se cierra desde aquí: «Sesión» lleva a ella, para mirar qué hacía (26-oct)
  await ui.pointer({ type: 'down', x: 3, y: 0, button: 'left', in: 'sel-otra3-t' })
  await ui.pointer({ type: 'up', x: 3, y: 0, button: 'left', in: 'sel-otra3-t' })
  expect(await textos()).not.toMatch(/Cerrar/)
  await ui.press({ key: 'el-sesion1' })
  await reloj.settle()
  expect(ordenes.some(o => o.includes('claude://claude.ai/epitaxy/local_datos'))).toBe(true)

  await ui.press({ key: 'tab-pajaro' })
  await tiene(/Paloma mensajera/, /te toca/, /Marco los fines de semana en gris/, /recomendada/)
  expect((await ui.find({ type: 'Input' }))?.props?.placeholder).toBe('Otra: escribe la tuya…')
  // el cuadro de «Otra», de varias líneas
  expect((await ui.find({ type: 'Input' }))?.props?.rows).toBeGreaterThanOrEqual(2)
  // con su ficha desplegada, el bloque de las preguntas: la mitad, con la recomendada, y la otra mitad, con lo tuyo
  await tiene(/Recomendada[ |]*50\u00a0%/, /Otra[ |]*50\u00a0%/, /Desde el panel[ |]*0\u00a0%/, /Semana[ |]*3/)
  await vuelca('pajaro')
  await ui.press({ key: 'op-otra1-0-1' })
  await ui.input({ key: 'otra-otra1-1', text: 'Tras probar en el móvil' })
  await tiene(/Lo que mandas a Agenda/)
  await vuelca('pajaro-resumen')
  await ui.press({ key: 'rs-mandar' })
  await reloj.settle()
  expect(mensajes.some(m => (m.to === 'otra1' || m.to?.sessionId === 'otra1') && String(m.text) === 'D-137 · respuesta: 1b; 2: Tras probar en el móvil')).toBe(true)
  // el tick de lo mandado se va solo en cuanto Agenda se pone a trabajar con la respuesta
  expect((await ui.findAll({ key: 'f-otra1-p-p' })).length).toBe(1)
  pon(`${CASA}/d-137/otra1.json`, { ...otra1(), toca: [], decisiones: [], estado: 'trabajando', turno: reloj.now() + 1000 })
  await reloj.advance(4000)
  await reloj.settle()
  expect((await ui.findAll({ key: 'f-otra1-p-p' })).length).toBe(0)
  await ui.press({ key: 'f-avisos-p-p' })
  await tiene(/Lo que ha pasado mientras tanto/, /Pruebas del formulario/)
  await vuelca('pajaro-avisos')

  await ui.press({ key: 'tab-genio' })
  await tiene(/Trabajador/, /Miniaturas de la galería/, /Vídeo de la portada en 4K/, /Revisar los enlaces/)
  // con su ficha desplegada, el bloque de los agentes de todas: uno de 3 min, que acabó mal
  await tiene(/Media[ |]*0:03\u00a0h/, /Fallidos[ |]*1/)
  await vuelca('genio')
  // ■ en lo de otra sesión (1-nov), con su segunda pulsación: se lo pide a ella, que es la que puede
  const mandados1 = mensajes.length
  await ui.press({ key: 'mb-para-r9-pide' })
  await tiene(/Parar/)
  await ui.press({ key: 'mb-para-r9-si' })
  await reloj.settle()
  expect(mensajes.slice(mandados1).map(m => [m.to?.sessionId ?? m.to, m.text])).toEqual([['otra2', 'D-137 · para r9 yo-123']])
  await ui.press({ key: 'v-acabados' })
  await tiene(/Pruebas del formulario/)
  await vuelca('genio-acabados')

  // la barra de la semana, la misma en las dos fichas: partida en sus días y con lo de hoy en ámbar (1.8.0)
  const barraSemana = async () => (await ui.findAll({})).find((x: any) => /^Semana: /.test(String(x.props?.alt ?? '')))?.props?.source as string
  await ui.press({ key: 'tab-marty' })
  const enMarty = await barraSemana()
  await ui.press({ key: 'tab-portales' })
  expect([enMarty === await barraSemana(), (enMarty?.match(/<text /g) ?? []).length]).toEqual([true, 7])
  await tiene(/Cuota y día/, /Por sesión/, /Cuándo lo usas/, /Lo hecho/)
  await vuelca('portales')
  // en un panel estrecho (44 columnas, unos 350 px), los botones de «Cuándo lo usas» y los periodos de «Lo hecho», en su
  // propia fila, debajo; en uno ancho, en la del título (1-dic)
  const filasPropias = async () => {
    const t = JSON.stringify(await ui.drawn())
    return ['cu-cab-abajo', 'dia-per-que'].map(k => t.includes(`"${k}"`))
  }
  expect(await filasPropias()).toEqual([false, false])
  await ui.redraw({ ...PANE, bodyColumns: 44 })
  expect(await filasPropias()).toEqual([true, true])
  // y el mapa: a lo ancho, cada fila en una línea; en uno muy estrecho (36 columnas), en dos, con las casillas a todo lo
  // ancho, para que no se salga por la derecha (1-dic)
  const formaFila = async () => (await ui.findAll({ key: 'cu-f-entre' }))[0]?.props?.flexDirection
  expect(await formaFila()).toBe('row')
  await ui.redraw({ ...PANE, bodyColumns: 36 })
  expect(await formaFila()).toBe('column')
  await ui.redraw(PANE)
  expect(await formaFila()).toBe('row')
  // Cuándo lo usas, sin celdas partidas, con lo de cada día al final y sus tres modos: año, mes y semana (28-nov); sin
  // texto debajo, solo la escala de menos a más
  const dibujado = async () => JSON.stringify(await ui.drawn())
  await tiene(/Año/, /Mes/, /el día/, /menos/, /más/)
  expect(await dibujado()).not.toContain('Media de esta semana')
  expect(await dibujado()).not.toContain('Izq.')
  await ui.press({ key: 'pl-ficha' })
  await ui.press({ key: 'pl-porSesion' })
  // la unidad de «Por sesión», con el botón de su cabecera: el %, los millones de tokens y los dólares (28-oct)
  await tiene(/semana y hoy/, /Sem\. 37 %/)
  await ui.press({ key: 'ps-unidad' })
  await tiene(/Tokens/, /Sem\. 3,30 M · Día 3,30 M/)
  await ui.press({ key: 'ps-unidad' })
  await tiene(/USD/, /Sem\. 6,00 \$ · Día 3,00 \$/)
  await vuelca('portales-dolares')
  await ui.press({ key: 'ps-unidad' })
  await tiene(/Sem\. 37 %/)
  await ui.press({ key: 'pl-cuando' })
  // con «Semana», en verde lo que te toca de aquí a la renovación y, en una línea, cómo acabarías a tu ritmo (1-dic)
  await tiene(/lo que te toca hasta el 100 %/, /A tu ritmo acabarías en|A tu ritmo llegarías|Ni a tu máximo/)
  expect(await dibujado()).not.toContain('de las últimas')
  // una hora que aún no ha llegado (hoy, domingo, a las 20): lo que te toca, en verde, en la fila de la semana de «Esta
  // hora»
  await ui.post({ mapa: 'dom', x: 41, columnas: 48 }, { in: 'cu-z-dom' })
  await reloj.settle()
  await tiene(/Domingo · 20:00–21:00/)
  expect(await dibujado()).toContain('>Te toca</text>')
  // el lunes 9, de antes del primer día apuntado (el sábado 14), no tiene casillas con «Semana»; con «Mes», sí
  await ui.press({ key: 'cu-mes' })
  // una casilla pulsada (el lunes, a las 15): su tarjeta, con la hora y el día en los tres modos
  await ui.post({ mapa: 'lun', x: 31, columnas: 48 }, { in: 'cu-z-lun' })
  await reloj.settle()
  await tiene(/Lunes · 15:00–16:00/, /Lunes, a las 15/)
  expect(await dibujado()).not.toContain('>Te toca</text>')
  // con su equis, para cerrarla siempre (1-dic)
  expect(await dibujado()).toContain('cu-det-x')
  // los modos la dejan (con «Mes», todas las filas tienen casillas), y con ellos no hay verde ni frase
  await ui.press({ key: 'cu-mes' })
  await tiene(/Lunes · 15:00–16:00/)
  expect(await dibujado()).not.toContain('lo que te toca')
  expect(await dibujado()).not.toContain('A tu ritmo')
  // con la tarjeta abierta, las flechas: izquierda y derecha, la hora de antes y la de después; arriba y abajo, el día de
  // antes y el de después, dando la vuelta (1-dic)
  const flecha = async (key: string, sale: RegExp) => {
    await ui.key({ key, in: 'cu-z-lun' })
    await reloj.settle()
    await tiene(sale)
  }
  await flecha('right', /Lunes · 16:00–17:00/)
  await flecha('up', /Domingo · 16:00–17:00/)
  await flecha('down', /Lunes · 16:00–17:00/)
  await flecha('down', /Martes · 16:00–17:00/)
  await flecha('up', /Lunes · 16:00–17:00/)
  await flecha('left', /Lunes · 15:00–16:00/)
  // y su equis la cierra
  await ui.press({ key: 'cu-det-x' })
  expect(await dibujado()).not.toContain('Lunes · 15:00')
  await ui.post({ mapa: 'lun', x: 31, columnas: 48 }, { in: 'cu-z-lun' })
  await reloj.settle()
  await tiene(/Lunes · 15:00–16:00/)
  // también «Histórico», delante de los otros tres, y su barra en la tarjeta (1-dic)
  const cab = await dibujado()
  const modosCu = ['cu-historico', 'cu-ano', 'cu-mes', 'cu-semana'].map(k => cab.indexOf(`"${k}"`))
  expect(modosCu.every((p, i) => p >= 0 && (i === 0 || p > (modosCu[i - 1] ?? 0)))).toBe(true)
  expect(cab).toContain('>Histórico</text>')
  await ui.press({ key: 'cu-historico' })
  await tiene(/Lunes · 15:00–16:00/, /en la semana, el mes, el año y todo el histórico/)
  await ui.press({ key: 'cu-mes' })
  // otra casilla la cambia por la suya, sin cerrarla antes («permitirte clicar otro… cambiando un panel por el del otro»)
  await ui.post({ mapa: 'mar', x: 20, columnas: 48 }, { in: 'cu-z-mar' })
  await reloj.settle()
  await tiene(/Martes · 10:00–11:00/)
  expect(await dibujado()).not.toContain('Lunes · 15:00')
  // pulsar fuera de las casillas (el nombre de una fila) la quita
  await ui.pointer({ type: 'down', x: 2, y: 0, button: 'left', in: 'cu-fx-lun-t' })
  await ui.pointer({ type: 'up', x: 2, y: 0, button: 'left', in: 'cu-fx-lun-t' })
  expect(await dibujado()).not.toContain('Martes · 10:00')
  // y un clic en cualquier otro sitio, también (1-dic): en otra tarjeta, en el título de esta, en el hueco de una fila o
  // entre tarjetas; con ella cerrada, esas zonas no están
  const conTapas = ['cu-fuera', 'ficha-fuera', 'porsesion-fuera', 'dia-fuera', 'cu-fmarco', 'cu-fmapa']
  const sinTarjeta = await dibujado()
  expect(conTapas.filter(k => sinTarjeta.includes(`"${k}-t"`))).toEqual([])
  for (const k of conTapas) {
    await ui.post({ mapa: 'lun', x: 31, columnas: 48 }, { in: 'cu-z-lun' })
    await reloj.settle()
    await tiene(/Lunes · 15:00–16:00/)
    await ui.pointer({ type: 'down', x: 1, y: 0, button: 'left', in: `${k}-t` })
    await ui.pointer({ type: 'up', x: 1, y: 0, button: 'left', in: `${k}-t` })
    expect({ k, sigue: (await dibujado()).includes('Lunes · 15:00') }).toEqual({ k, sigue: false })
  }
  // y un botón, como siempre
  await ui.post({ mapa: 'lun', x: 31, columnas: 48 }, { in: 'cu-z-lun' })
  await reloj.settle()
  await tiene(/Lunes · 15:00–16:00/)
  await ui.press({ key: 'ps-unidad' })
  expect(await dibujado()).not.toContain('Lunes · 15:00')
  await ui.press({ key: 'ps-unidad' })
  await ui.press({ key: 'ps-unidad' })
  await ui.press({ key: 'dia-todas' })
  await ui.press({ key: 'pl-dia' })
  await tiene(/La semana, día a día/, /semana y hoy/, /Vista semanal/)
  // la media de la semana día a día: la del mes, por defecto, la del año o la de todo el histórico (28-nov y 1-dic)
  await tiene(/tu media del mes/)
  await ui.press({ key: 'sem-historico' })
  await tiene(/tu media histórica/)
  await ui.press({ key: 'sem-ano' })
  await tiene(/tu media del año/)
  await ui.press({ key: 'sem-mes' })
  // sus botones, de izquierda a derecha: histórico, año y mes, y el ojo a la derecha del todo, sin trimestre (1-dic)
  const tira = await dibujado()
  const sitios = ['sem-historico', 'sem-ano', 'sem-mes', 'sem-ojo'].map(k => tira.indexOf(`"${k}"`))
  expect(sitios.every((p, i) => p >= 0 && (i === 0 || p > (sitios[i - 1] ?? 0)))).toBe(true)
  expect(tira).not.toContain('"sem-trimestre"')
  // «Lo hecho»: hoy, esta semana, este mes, este año o todo, con sus botones igual de altos que «Sesión» y «Todas» (1-dic)
  const pers = ['dia-per-hoy', 'dia-per-semana', 'dia-per-mes', 'dia-per-ano', 'dia-per-todo'].map(k => tira.indexOf(`"${k}"`))
  expect(pers.every((p, i) => p >= 0 && (i === 0 || p > (pers[i - 1] ?? 0)))).toBe(true)
  const alto = (k: string) => Number(new RegExp(`"key":"${k}-k"[^]*?"height":(\\d+)`).exec(tira)?.[1])
  expect([alto('dia-per-mes'), alto('dia-per-hoy'), alto('dia-todas')]).toEqual([26, 26, 26])
  // el ojo: por defecto, sin las cifras de la media; pulsado, con ellas, y otra vez, sin ellas. Sus rayas, siempre
  const cifrasMedia = (t: string) => (t.match(/<text [^>]*fill=\\"#e2b93b\\"/g) ?? []).length
  const rayasMedia = (t: string) => (t.match(/width=\\"36\\" height=\\"2\\" rx=\\"1\\" fill=\\"#e2b93b\\"/g) ?? []).length
  expect([cifrasMedia(tira), rayasMedia(tira) > 0]).toEqual([0, true])
  await ui.press({ key: 'sem-ojo' })
  const conOjo = await dibujado()
  expect([cifrasMedia(conOjo) > 0, rayasMedia(conOjo)]).toEqual([true, rayasMedia(tira)])
  await ui.press({ key: 'sem-ojo' })
  expect(cifrasMedia(await dibujado())).toBe(0)
  // las cuatro vistas de la semana, con el botón de su esquina, y de vuelta a la primera; sin la media, tampoco sus botones
  await ui.press({ key: 'sem-vista' })
  await tiene(/tu media del mes/)
  expect([(await dibujado()).includes('"sem-filas"'), (await dibujado()).includes('"sem-ojo"')]).toEqual([true, true])
  await ui.press({ key: 'sem-vista' })
  await tiene(/por dónde va la semana/)
  expect(await dibujado()).not.toContain('"sem-ojo"')
  await ui.press({ key: 'sem-vista' })
  await tiene(/lo gastado/, /a tu ritmo, /, /lo justo/)
  await ui.press({ key: 'sem-vista' })
  await tiene(/tu media del mes/)
  expect([(await dibujado()).includes('"sem-filas"'), (await dibujado()).includes('"sem-ojo"')]).toEqual([false, true])
  await vuelca('portales-abierto')
  await ui.unmount()

  // En la terminal no hay Svg: el árbol tiene que valer igual, pestaña a pestaña
  const terminal: any = await $.ui.mount({ plugin: 'd-137', surface: 'terminal', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  for (const p of ['marty', 'doc', 'pajaro', 'genio', 'portales']) {
    await terminal.press({ key: `tab-${p}` })
    expect((await terminal.findAll({})).length).toBeGreaterThan(5)
    // y ningún botón en blanco
    const botones = (await terminal.findAll({ type: 'Button' })) as { key?: string; text?: string }[]
    expect(botones.filter(b => !String(b.text ?? '').replace(/[\u2800\s]/g, '')).map(b => b.key)).toEqual([])
  }
  await terminal.unmount()

  // La respuesta que llega de otro panel: esta sesión tiene una decisión pendiente, y pasa como mensaje de la persona, que
  // Claude lee tal cual (sin el marco de lo que manda un plugin), y sale del panel al llegar, aunque la sesión esté
  // trabajando y la respuesta espere su turno (28-oct: «ya mandé la respuesta por el propio mod y siguen pendientes»)
  const recibida: any = await $.session.receive({ origin: { kind: 'peer', plugin: 'd-137' }, text: 'D-137 · respuesta: 1b' } as any)
  expect(String(recibida?.consumed ?? '')).toContain('D-137')
  await reloj.settle()
  expect(enviados.some(t => t === 'Respuesta desde el panel D-137: 1b')).toBe(true)
  expect(mia().toca).toEqual([])
  expect(mia().decisiones ?? []).toEqual([])
  // Las decisiones siguen hasta que las contesta: un turno que no empieza con un mensaje suyo no las quita; su
  // respuesta desde el panel, sí, también con el «The d-137 plugin sent a message:» que le pone delante la app
  await $.tool.call({
    tool: 'mcp__d-137__progreso',
    decisiones: [{ titulo: '¿Paso la portada a las demás páginas?', opciones: ['Sí, a todas', 'Solo al inicio'], recomendada: 1 }],
  } as any)
  await $.turn.start({ text: 'una cosa más', turnId: 't3' } as any)
  await reloj.settle()
  expect(mia().toca).toEqual(['¿Paso la portada a las demás páginas?'])
  await $.turn.complete({ turnId: 't3', answer: 'ok', text: 'ok', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
  await reloj.settle()
  expect(mia().toca).toEqual(['¿Paso la portada a las demás páginas?'])
  await $.turn.start({ text: 'The d-137 plugin sent a message:\nRespuesta desde el panel D-137: 1b', turnId: 't4' } as any)
  await reloj.settle()
  expect(mia().toca).toEqual([])
  // y su ficha, ya sin preguntas: en Decisión deja de salir como pendiente al momento
  expect(mia().decisiones ?? []).toEqual([])
  // Contestadas en el chat (26-oct): un mensaje suyo las quita al llegar, y a Claude le llegan al lado para que
  // mande otra vez las que sigan sin contestar; una orden o el mensaje de otra sesión, no
  await $.tool.call({
    tool: 'mcp__d-137__progreso',
    decisiones: [{ titulo: '¿Subo la portada a producción?', opciones: ['Sí, ya', 'Aún no'], recomendada: 1 }],
  } as any)
  expect(mia().toca).toEqual(['¿Subo la portada a producción?'])
  await $.prompt.submit({ text: '/marty', command: { name: 'marty', args: '' }, origin: { kind: 'composer' }, wait: false } as any)
  await $.prompt.submit({ text: '¿cómo vas?', origin: { kind: 'peer' }, wait: false } as any)
  await reloj.settle()
  expect(mia().toca).toEqual(['¿Subo la portada a producción?'])
  await $.prompt.submit({ text: '1b', origin: { kind: 'composer' }, wait: false } as any)
  await reloj.settle()
  expect(mia().toca).toEqual([])
  expect(mia().decisiones ?? []).toEqual([])
  expect(contextos.at(-1)).toContain('¿Subo la portada a producción?: a) Sí, ya · b) Aún no (recomendada)')
  // La de un modelo de otra sesión (sin el mod) llega como siempre
  const otro: any = await $.session.receive({ origin: { kind: 'peer' }, text: 'D-137 · respuesta: 1a' } as any)
  expect(otro?.consumed).toBeUndefined()

  await $.turn.complete({ turnId: 't4', answer: 'ok', text: 'ok', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
  await reloj.advance(400)
  await reloj.settle()
  // la que recibe la recarga de otra sesión, del botón «Mods» de su barra (con el marco con el que llega de verdad), la deja escrita en su caja, ya,
  // sin pasársela a Claude; si tienes algo escrito, al acabar su turno y sin tocar el portapapeles; de alguien sin el
  // mod, llega como cualquier mensaje
  const MARCO = (cuerpo: string) => `Another Claude session sent a message:\n<cross-session-message from="uds:x" from-session="local_web" from-name="Web-02" from-mode="bypass" from-plugin="d-137">\n${cuerpo}\n</cross-session-message>\n\nThis came from another Claude session — not typed by your user.`
  const puestos0 = puestos.length
  const copiados0 = copiados.length
  const escritas = () => puestos.slice(puestos0).filter(p => p === '/reload-plugins').length
  caja = { text: '', cursor: 0 }
  const recibe: any = await $.session.receive({ origin: { kind: 'peer', plugin: 'barra' }, text: MARCO('D-137 · recarga el mod') } as any)
  expect(String(recibe?.consumed ?? '')).toContain('recarga')
  await reloj.advance(400)
  await reloj.settle()
  expect(escritas()).toBe(1)
  await $.turn.start({ text: 'otra cosa', turnId: 't9' } as any)
  const enTurno: any = await $.session.receive({ origin: { kind: 'peer', plugin: 'd-137' }, text: MARCO('D-137 · recarga el mod') } as any)
  expect(String(enTurno?.consumed ?? '')).toContain('recarga')
  await reloj.advance(400)
  await reloj.settle()
  expect(escritas()).toBe(2)
  caja = { text: 'a medio escribir', cursor: 16 }
  const conTexto: any = await $.session.receive({ origin: { kind: 'peer', plugin: 'd-137' }, text: MARCO('D-137 · recarga el mod') } as any)
  expect(String(conTexto?.consumed ?? '')).toContain('recarga')
  await reloj.advance(400)
  await reloj.settle()
  expect(escritas()).toBe(2)
  expect(copiados.slice(copiados0)).toEqual([])
  caja = { text: '', cursor: 0 }
  await $.turn.complete({ turnId: 't9', answer: 'hecho', text: 'hecho', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
  await reloj.advance(400)
  await reloj.settle()
  expect(escritas()).toBe(3)
  // lo que pide ■ en el panel de otra sesión se para aquí, sin pasárselo a Claude; si ya no corre, sale igual de lo que
  // sigue en marcha; y si no se puede, se lo dice, y aquella lo enseña
  await $.tool.call({ tool: 'Bash', command: 'python largo.py', description: 'Un render largo', run_in_background: true } as any)
  await reloj.settle()
  const pideParar: any = await $.session.receive({ origin: { kind: 'peer', plugin: 'd-137' }, text: MARCO('D-137 · para b123 otra2') } as any)
  expect(String(pideParar?.consumed ?? '')).toContain('parar')
  await reloj.advance(200)
  await reloj.settle()
  expect(mia().acabadas.find((x: any) => x.id === 'b123')?.estado).toBe('killed')
  const mandados2 = mensajes.length
  await $.session.receive({ origin: { kind: 'peer', plugin: 'd-137' }, text: MARCO('D-137 · para ido otra2') } as any)
  await reloj.advance(200)
  await reloj.settle()
  expect(mensajes.slice(mandados2)).toEqual([])
  await $.session.receive({ origin: { kind: 'peer', plugin: 'd-137' }, text: MARCO('D-137 · para terco otra2') } as any)
  await reloj.advance(200)
  await reloj.settle()
  expect(mensajes.slice(mandados2).map(m => [m.to?.sessionId ?? m.to, m.text])).toEqual([['otra2', 'D-137 · no se pudo parar «terco»: No se deja']])
  const noPudo: any = await $.session.receive({ origin: { kind: 'peer', plugin: 'd-137' }, text: MARCO('D-137 · no se pudo parar «Render»: No se deja') } as any)
  expect(String(noPudo?.consumed ?? '')).toContain('parar')
  expect(avisos[avisos.length - 1]).toBe('No se pudo parar «Render»: No se deja')
  const ajena: any = await $.session.receive({ origin: { kind: 'peer' }, text: MARCO('D-137 · recarga el mod') } as any)
  expect(ajena?.consumed).toBeUndefined()
  // al reabrir una sesión su coste sale a cero y vuelve a lo que llevaba: no es gasto nuevo (hasta el 1-nov, se
  // apuntaba otra vez todo); de ahí en adelante, lo que suba sí
  const apuntado = () => JSON.parse(fs.get(`${CASA}/d-137/registro/yo-123.json`)?.text ?? '{}')
  const llevaba = usd
  const hoyAntes = apuntado().dias[hoy].usd
  usd = 0
  await $.turn.start({ text: 'sigo', turnId: 't10' } as any)
  await reloj.settle()
  expect(apuntado().alto).toBe(llevaba)
  usd = llevaba + 0.5
  await $.turn.complete({ turnId: 't10', answer: 'ya', text: 'ya', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
  await reloj.settle()
  expect(apuntado().visto).toBe(llevaba + 0.5)
  expect(apuntado().alto).toBeUndefined()
  expect(Math.round(apuntado().dias[hoy].usd * 100)).toBe(Math.round((hoyAntes + 0.5) * 100))
})

test('La cabeza de cada personaje y las filas de «Cuándo lo usas»', async () => {
  // cada uno, la suya, con el cuello de la camiseta (Marty y Azul solo se distinguen por ella) y sin lo que no es cabeza
  // (la cola de Copito, la copa de Liz)
  expect(TAGS).toEqual(['M-01', 'M-02', 'M-03', 'M-04', 'M-05', 'M-08', 'Verano', 'Liz', 'Gerardo', 'Copito', 'Terror', 'Pompis', 'Mantequillo', 'Michi',
    'Poli', 'Vaquero', 'Pirata', 'Gecko', 'Ciclope', 'Toxico', 'MiniDoc', 'Astronauta', 'Pepinillo', 'Pecas', 'Ronin'])
  // los 11 nuevos (28-oct), con su dibujo pequeño para las casillas, no el del Marty de siempre
  for (const t of TAGS.slice(14)) expect(spriteDe(t).tag).toBe(t)
  expect(new Set(TAGS.map(t => cabezaDe(t).svg)).size).toBe(TAGS.length)
  for (const t of TAGS) {
    const c = cabezaDe(t)
    expect(c.h).toBeGreaterThanOrEqual(14)
    expect(c.h).toBeLessThanOrEqual(26)
  }
  expect(cabezaDe('M-01').h).toBe(22)
  expect(cabezaDe('Copito').w).toBe(18)
  // el nombre de cada uno, el de su ficha
  expect(TAGS.map(nombreTag)).toEqual(['Marty D-137', 'Azul', 'Evil', 'Mutante', 'Xenomarty', 'Martinator', 'Verano',
    'Liz', 'Gerardo', 'Copito', 'Terror', 'Pompis', 'Mantequillo', 'Michi', 'Poli', 'Vaquero', 'Pirata', 'Gecko',
    'Cíclope', 'Tóxico', 'Mini Doc', 'Astronauta', 'Pepinillo', 'Pecas', 'Ronin'])
  // uno que no se sabe quién es (o uno de los quitados), la del Marty
  expect(cabezaDe(undefined).svg).toBe(cabezaDe('M-01').svg)
  expect(cabezaDe('M-06').svg).toBe(cabezaDe('M-01').svg)
  // a una sesión nueva le toca uno al azar entre los menos usados (5-nov): primero los que no tiene ninguna; cuando
  // ya los tienen todos, los que tienen uno, y así. El de dos cabezas y el afro (M-06, M-07) ya no se reparten
  const todos = (n: number) => Object.fromEntries(TAGS.map(t => [t, n]))
  expect(menosUsado({ ...todos(1), Terror: 0 })).toBe('Terror')
  expect(menosUsado({ ...todos(2), Gerardo: 1, Ronin: 1 }, () => 0)).toBe('Gerardo')
  expect(menosUsado({ ...todos(2), Gerardo: 1, Ronin: 1 }, () => 0.999)).toBe('Ronin')
  expect(new Set(Array.from({ length: 25 }, (_, i) => menosUsado({}, () => i / 25)))).toEqual(new Set(TAGS))
  expect(['M-06', 'M-07']).not.toContain(menosUsado({ 'M-06': 0, 'M-07': 0, ...todos(1) }))
  // cuántas sesiones tienen cada uno: las de la app, también las archivadas, y esta, que la app no cuenta; la borrada y
  // los personajes que ya no se reparten, no. Sin la app (en la terminal), las que aún tienen su transcripción
  const a = (clave: string, tag: string, ids: string[] = []) => ({ clave, tag, desde: 0, ids })
  const asig = [a('local_a', 'Terror'), a('local_b', 'Terror'), a('local_borrada', 'Ronin'), a('local_yo', 'Liz'), a('local_c', 'M-06')]
  const app = new Map([['local_a', 'Doc'], ['local_b', 'Web-02'], ['local_c', 'Vieja']])
  expect(repartoDe(asig, { app, yo: 'local_yo', ahora: 1 }).cuentas).toEqual({ Terror: 2, Liz: 1 })
  const enDisco = new Set(['id-1', 'id-3'])
  expect(repartoDe([a('id-1', 'Ronin', ['id-1']), a('id-2', 'Poli', ['id-2']), a('local_x', 'Gecko', ['id-0', 'id-3'])],
    { app: null, enDisco, ahora: 1 }).cuentas).toEqual({ Ronin: 1, Gecko: 1 })
  // a quién espera una bloqueada: por su id; las fichas de antes del 5-nov, por su personaje
  const f = (id: string, tag: string) => ({ id, tag } as any)
  expect([esperaA({ ruta: 'a', de: 'Liz', deId: 'x2' }, f('x1', 'Liz')), esperaA({ ruta: 'a', de: 'Liz', deId: 'x2' }, f('x2', 'Liz')),
    esperaA({ ruta: 'a', de: 'Liz' }, f('x1', 'Liz')), esperaA(null, f('x1', 'Liz'))]).toEqual([false, true, true, false])

  // Cuándo lo usas, el lunes 26 a las 17:40, con lo de hoy y lo del domingo 25
  const AHORA = new Date(2026, 9, 26, 17, 40, 0).getTime()
  const hoy = Array.from({ length: 24 }, (_, h) => (h >= 9 && h <= 17 ? 0.6 : 0))
  const domingo = Array.from({ length: 24 }, (_, h) => (h >= 10 && h <= 20 ? 0.7 : 0))
  const g = { dias: {}, horas: { '2026-10-26': hoy, '2026-10-25': domingo } }
  const ceros = Array.from({ length: 24 }, () => 0)
  // La semana, plegada (sin la de la cuota, de lunes a domingo): de lunes a viernes («Semana», 28-nov), lo de esta
  // semana, sumado (solo el lunes); el finde aún no ha llegado; hoy, lo de hoy
  expect(horasDe(g, AHORA, false, 'semana').map(f => [f.nombre, f.valores])).toEqual([['Semana', hoy], ['Finde', null], ['Hoy', hoy]])
  // El mes, plegado: una semana normal (desde el 1-dic; antes, la media de un día): la media de un día de las cuatro semanas
  // de antes, por cinco entre semana (sin nada) y por dos el finde (el domingo: el sábado 24, antes del primer día con algo,
  // no cuenta); hoy, la media de los lunes de antes (sin nada; 28-nov). El color, el de un día (`dias`)
  const mesP = horasDe(g, AHORA, false, 'mes')
  expect(mesP.map(f => [f.nombre, f.valores])).toEqual([['Semana', ceros], ['Finde', domingo.map(v => v * 2)], ['Hoy', ceros]])
  expect(mesP.map(f => f.dias)).toEqual([5, 2, 1])
  // La semana, desplegada: cada día de esta semana; los que no han llegado, sin nada
  const semana = horasDe(g, AHORA, true, 'semana')
  expect(semana.map(f => f.nombre)).toEqual(['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'])
  expect(semana.map(f => f.valores)).toEqual([hoy, null, null, null, null, null, null])
  expect(semana.map(f => !!f.fuerte)).toEqual([true, false, false, false, false, false, false])
  // El mes, desplegado: la de cada día de la semana en las cuatro de antes, también la de hoy (28-nov: «año y mes no
  // cambian en el día actual»), que sigue en negrita
  const mes = horasDe(g, AHORA, true, 'mes')
  expect(mes.map(f => f.valores)).toEqual([ceros, ceros, ceros, ceros, ceros, ceros, domingo])
  expect(mes.map(f => !!f.fuerte)).toEqual([true, false, false, false, false, false, false])
  // y el año, lo mismo con las 52 de antes (aquí, con un solo domingo, igual)
  expect(horasDe(g, AHORA, true, 'ano').map(f => f.valores)).toEqual([ceros, ceros, ceros, ceros, ceros, ceros, domingo])
  // El martes a las 10:30, lo de esta semana, sumado: a las 9, lo del lunes y lo del martes; a las 15, solo lo del lunes,
  // que las 15 del martes aún no han llegado
  const martes = Array.from({ length: 24 }, (_, h) => (h >= 9 && h <= 10 ? 0.4 : 0))
  const g2 = { dias: {}, horas: { '2026-10-26': hoy, '2026-10-27': martes } }
  const entre = horasDe(g2, new Date(2026, 9, 27, 10, 30, 0).getTime(), false, 'semana')[0]
  expect([entre?.valores?.[9], entre?.valores?.[15], entre?.dias]).toEqual([1, 0.6, 2])
})

test('El histórico: lo de cada día, lo que sigue de otra, lo borrado y lo de antes del mod', async () => {
  const MIN = 60000
  const iso = (t: number) => new Date(t).toISOString()
  const turno = (id: string, t: number, min: number, tok: number) => [
    JSON.stringify({ type: 'user', uuid: `${id}u`, timestamp: iso(t), turnPosition: { promptIndex: 1 }, message: { content: 'hola' } }),
    JSON.stringify({ type: 'assistant', uuid: `${id}a`, timestamp: iso(t + MIN), requestId: `r${id}`, message: { id: `m${id}`, usage: { input_tokens: tok, output_tokens: 0 } } }),
    JSON.stringify({ type: 'system', subtype: 'stop_hook_summary', uuid: `${id}f`, timestamp: iso(t + min * MIN) }),
  ].join('\n')
  const lee = (...turnos: string[]) => analiza([{ texto: turnos.join('\n'), principal: true }])
  const sep30 = new Date(2026, 8, 30, 12).getTime()
  const oct2 = new Date(2026, 9, 2, 12).getTime()
  const base = { id: 's1', tag: 'M-03', rotulo: 'Web', nombre: 'Web - Portada' }
  // el coste de la sesión, repartido por lo que pesa cada día, diga lo que diga lo apuntado por días
  const dos = lee(turno('a', sep30, 10, 1000), turno('b', oct2, 20, 3000))
  const r = { ...base, visto: 100, dias: { '2026-10-02': { usd: 180, hechos: [] } } }
  const h1 = historicoDe(null, dos, r, { id: 's1', nombre: 'Web - Portada', fin: oct2 + 3600000, leido: 5, sigue: ['p0'] })
  expect(h1.dias['2026-09-30']).toEqual({ usd: 25, peso: 1000, tok: 1000, activa: 10 * MIN, maxT: 10 * MIN, maxTok: 1000, maxPeso: 1000, archivos: 0 })
  expect(h1.dias['2026-10-02']?.usd).toBe(75)
  expect(h1.inicio).toBe(sep30)
  // lo que el registro ha olvidado, o una transcripción que ya no está, se queda; y lo nuevo se suma
  const h2 = historicoDe(h1, lee(turno('c', oct2 + 2 * 3600000, 5, 500)), { ...base, visto: 110, dias: {} },
    { id: 's1', nombre: 'Web - Portada', fin: oct2 + 3 * 3600000 })
  expect(h2.dias['2026-09-30']?.usd).toBe(27.5)
  expect(h2.dias['2026-09-30']?.tok).toBe(1000)
  expect(h2.dias['2026-10-02']?.usd).toBe(82.5)
  expect(h2.dias['2026-10-02']?.tok).toBe(3000)
  // y el coste no baja aunque el contador de la sesión lo haga
  expect(Object.values(historicoDe(h2, analiza([]), { ...base, visto: 3, alto: 120, dias: {} }, { id: 's1', fin: oct2 }).dias).reduce((s, x) => s + x.usd, 0)).toBe(120)
  expect(h2.sigue).toEqual(['p0'])
  expect(h2.leido).toBe(5)
  // la de la que sigue no cuenta aparte: su coste y sus tokens ya van en esta
  const seguida = historicoDe(null, lee(turno('p', sep30 - 86400000, 10, 900)), { ...base, id: 'p0', nombre: 'Web de antes', visto: 40, dias: {} }, { id: 'p0', fin: sep30 })
  // una sesión borrada antes de que hubiera histórico: lo de toda la sesión, repartido entre los días que recuerda su registro
  const borrada = historicoDe(null, analiza([]), { ...base, id: 'b1', nombre: '12 candidaturas', visto: 190,
    dias: { '2026-10-29': { usd: 100, tok: 2e6, hechos: [] }, '2026-10-30': { usd: 50, tok: 1e6, hechos: [] } },
    sesion: { inicio: oct2, activa: 3600000, maxT: 1800000, maxTok: 5e5, maxPeso: 100, peso: 1000, tok: 6e6, archivos: 12 } }, { id: 'b1', fin: oct2 + 86400000 })
  const cuenta = (campo: 'usd' | 'tok' | 'activa' | 'archivos') => Object.values(borrada.dias).reduce((s, x) => s + x[campo], 0)
  expect([cuenta('usd'), cuenta('tok'), cuenta('activa'), cuenta('archivos')]).toEqual([190, 6e6, 3600000, 12])
  // y una de antes del mod, sin coste: sale de lo que pesa, a lo que vale el peso en las demás
  const vieja = historicoDe(null, lee(turno('v', sep30, 6, 2000)), null, { id: 'v1', fin: sep30 + 6 * MIN })
  expect(vieja.nombre).toBe('v1')
  const vacia = historicoDe(null, analiza([]), null, { id: 'nada', fin: oct2 })
  const hs = [h2, seguida, borrada, vieja, vacia]
  const meses = mesesDe(hs, oct2 + 4 * 3600000, new Set())
  expect(meses.map(m => m.mes)).toEqual(['2026-09', '2026-10'])
  expect(meses[0]?.sesiones.map(s => s.nombre)).toEqual(['v1', 'Web - Portada'])
  expect(meses[1]?.usd).toBe(82.5 + 190)
  expect(meses[1]?.sesiones.map(s => s.nombre)).toEqual(['12 candidaturas', 'Web - Portada'])
  expect(meses[0]?.estimado).toBe(true)
  expect(meses[1]?.estimado).toBe(false)
  const peso = 1000 + 3000 + 1000
  const precio = (110 + 190) / peso
  expect(Math.round((meses[0]?.usd ?? 0) * 1000)).toBe(Math.round((27.5 + 2000 * precio) * 1000))
  // el tiempo abierto, en el mes en que pasó: Web, de septiembre a octubre
  const finSep = new Date(2026, 9, 1).getTime()
  expect(meses[0]?.abierta).toBe(finSep - sep30 + 6 * MIN)
  const t = totalesDe(hs, oct2 + 4 * 3600000, new Set())
  expect(t?.n).toBe(3)
  expect(t?.desde).toBe(sep30)
  expect(t?.estimado).toBe(true)
  expect(t?.tok).toBe(1000 + 3000 + 6e6 + 2000)
  expect(totalesDe([vacia], 0, new Set())).toBeNull()
  // la ficha de Doc, solo lo de este mes, del día 1 a hoy (3-nov): octubre, sin lo de septiembre; y un mes sin nada, a cero
  const oct = esteMes(hs, oct2 + 4 * 3600000, new Set())
  expect([oct.n, oct.usd, oct.tok, oct.desde]).toEqual([2, 82.5 + 190, 3000 + 6e6, new Date(2026, 9, 1).getTime()])
  expect(esteMes(hs, new Date(2026, 11, 5).getTime(), new Set()).n).toBe(0)
  // sin Chrome ni Edge, el botón abre la ventana de imprimir, que también guarda en PDF
  expect(informeHtml(meses, t as NonNullable<typeof t>, oct2)).toContain('onclick="print()"')
})

test('El rótulo, la semana desde el lunes, lo de cada sesión y los tokens', async () => {
  // sin guion, el rótulo es la primera palabra y el resto va debajo (28-oct)
  const f = (nombre: string) => ({ id: 'x', tag: 'M-03', nombre, rotulo: '', desde: 1, latido: 1, estado: 'esperando' as const,
    turno: 0, paso: '', toca: [], archivos: [], espera: null })
  // con la dimensión por el principio del nombre (la de sin opciones)
  leeAjustes({})
  expect(rotuloDe('Not-02 Notas del proyecto', 'mi-web')).toBe('Not-02')
  expect(restoDe(f('Not-02 Notas del proyecto'))).toBe('Notas del proyecto')
  expect(rotuloDe('Web - Portada nueva', 'mi-web')).toBe('Web')
  expect(restoDe(f('Web - Portada nueva'))).toBe('Portada nueva')
  expect(rotuloDe('M-02 PDF Informe', 'mi-web')).toBe('PDF')
  expect(restoDe(f('M-02 PDF Informe'))).toBe('Informe')
  expect(rotuloDe('Web-02', 'mi-web')).toBe('Web-02')
  expect(restoDe(f('Web-02'))).toBe('')
  expect(rotuloDe('mi-web-3', 'mi-web')).toBe('mi-web')
  // con la dimensión por repo o por rama (29-oct), el rótulo es el nombre entero, y debajo va entero; sin nombre
  // propio, la carpeta, como siempre
  leeAjustes({ dimension: 'Mismo repo' })
  expect(rotuloDe('Web - Portada nueva', 'mi-web')).toBe('Web - Portada nueva')
  expect(rotuloDe('M-02 PDF Informe', 'mi-web')).toBe('PDF Informe')
  expect(restoDe(f('Not-02 Notas del proyecto'))).toBe('Not-02 Notas del proyecto')
  expect(rotuloDe('mi-web-3', 'mi-web')).toBe('mi-web')
  leeAjustes({ dimension: 'Una que ya no está' })
  expect(rotuloDe('Not-02 Notas del proyecto', 'mi-web')).toBe('Not-02')

  // La semana: sin saber cuándo se renueva, desde el lunes a las 0:00 (el domingo 1-nov a las 23:59, aún la del 26)
  const vacia = { dias: {}, horas: {} }
  const a = (dia: number, h: number, m = 0) => new Date(2026, 9, dia, h, m).getTime()
  expect(ventanaSemana({}, vacia, a(28, 10, 38))).toEqual({ inicio: a(26, 0), fin: a(26 + 7, 0) })
  expect(ventanaSemana({}, vacia, a(32, 23, 59)).inicio).toBe(a(26, 0))
  expect(ventanaSemana({}, vacia, a(33, 0)).inicio).toBe(a(33, 0))
  // con la renovación que dijo Claude Code, aunque sea de la semana pasada: la de ahora, siete días después
  const pasada = { ...vacia, ultimo: { pct: 94, cuando: 1, resetsAt: '2026-10-28T09:00:00.000Z' } }
  expect(new Date(ventanaSemana({}, pasada, a(28, 10, 38)).fin).toISOString()).toBe('2026-11-04T09:00:00.000Z')
  expect(new Date(ventanaSemana({}, pasada, a(28, 9, 30)).fin).toISOString()).toBe('2026-10-28T09:00:00.000Z')

  // Lo de cada sesión desde que se renovó (el 28 a las 10:00): la que solo gastó antes desaparece; del día del corte,
  // lo de sus horas desde las 10; de un día sin horas (de antes del cambio), nada si es el del corte
  const h = (n: number, de: number) => Array.from({ length: 24 }, (_, i) => (i === de ? n : 0))
  const reg = (id: string, dias: Record<string, unknown>) => ({ id, tag: 'M-01', rotulo: id, nombre: id, dias } as any)
  const regs = [
    reg('antes', { '2026-10-28': { usd: 2, hechos: [], usdH: h(2, 9), tok: 900, tokH: h(900, 9) } }),
    reg('despues', { '2026-10-28': { usd: 5, hechos: [], usdH: h(3, 11), tok: 700, tokH: h(700, 11) }, '2026-10-27': { usd: 4, hechos: [] } }),
    reg('vieja', { '2026-10-28': { usd: 6, hechos: [] } }),
  ]
  const lista = porSesion(regs, [], a(28, 10), a(28, 12))
  expect(lista.map(x => [x.id, x.usdSemana, x.usdHoy, x.tokSemana])).toEqual([['despues', 3, 3, 700]])
  // otro día de la semana, entero; y desde las 0:00, el día entero aunque no tenga horas
  expect(gastadoDesde(regs[1], 'usd', a(26, 10))).toBe(9)
  expect(gastadoDesde(regs[2], 'usd', a(28, 0))).toBe(6)

  // Los tokens de una transcripción: cada respuesta una vez (con la cifra más alta), las de todas, en su hora
  const l = (id: string, t: number, salida: number) => JSON.stringify({ type: 'assistant', timestamp: new Date(t).toISOString(),
    requestId: `r${id}`, message: { id: `m${id}`, usage: { input_tokens: 1, output_tokens: salida, cache_read_input_tokens: 100, cache_creation_input_tokens: 10 } } })
  const tk = tokensDe([[l('1', a(28, 9, 5), 3), l('1', a(28, 9, 5), 9), '{"type":"user"', ''].join('\n'), l('2', a(28, 11), 89)])
  expect(tk.total).toBe(120 + 200)
  expect(tk.dias['2026-10-28']?.[9]).toBe(120)
  expect(tk.dias['2026-10-28']?.[11]).toBe(200)
  // el uso de una respuesta copiada de la sesión de antes: a cero arriba y entero en sus iteraciones
  expect(usoDe({ input_tokens: 0, output_tokens: 0, iterations: [{ input_tokens: 2, output_tokens: 10, cache_read_input_tokens: 1000, cache_creation_input_tokens: 0 }] }).n).toBe(1012)
  // la sesión de antes sale del resumen: la de la propia sesión, no
  const resumen = JSON.stringify({ type: 'user', isCompactSummary: true, message: { content: 'read the full transcript at: C:\\x\\11111111-2222-4333-8444-555555555555.jsonl y la suya 99999999-2222-4333-8444-555555555555.jsonl' } })
  expect(anterioresDe(resumen, '99999999-2222-4333-8444-555555555555')).toEqual(['11111111-2222-4333-8444-555555555555'])
  expect(anterioresDe(resumen.replace('full transcript at', 'otra cosa'), 'x')).toEqual([])
  // los ratos: del mensaje a su última respuesta, cortados mientras pregunta; una línea copiada (mismo uuid), una vez
  const T0 = Date.parse('2026-10-28T09:00:00Z')
  const ln = (o: Record<string, unknown>, min: number) => JSON.stringify({ ...o, timestamp: new Date(T0 + min * 60000).toISOString() })
  const msg = (uuid: string, min: number) => ln({ type: 'user', uuid, turnPosition: { promptIndex: 1 }, message: { content: 'hola' } }, min)
  const res = (uuid: string, min: number, extra: Record<string, unknown> = {}) => ln({ type: 'assistant', uuid, requestId: uuid, message: { id: uuid, content: [], usage: { input_tokens: 100, output_tokens: 0 } }, ...extra }, min)
  const pregunta = ln({ type: 'assistant', uuid: 'p', message: { id: 'p', content: [{ type: 'tool_use', id: 'q', name: 'AskUserQuestion', input: {} }] } }, 10)
  const respuesta = ln({ type: 'user', uuid: 'r', message: { content: [{ type: 'tool_result', tool_use_id: 'q', content: 'a' }] } }, 40)
  const una = [msg('m1', 0), res('a1', 5), pregunta, respuesta, res('a2', 45), msg('m2', 60), res('a3', 70)].join('\n')
  const an = analiza([{ texto: una, principal: true }, { texto: res('a1', 5), principal: true }])
  expect(an.tramos.map(t => [(t.desde - T0) / 60000, (t.hasta - T0) / 60000, t.tok])).toEqual([[0, 10, 100], [40, 45, 100], [60, 70, 100]])
  expect(an.tok).toBe(300)
  // y lo que hace sola tras más de 15 min sin nada (sin mensaje tuyo delante) es otro rato; lo de un subagente, ninguno
  const sola = [msg('n1', 0), res('n2', 5), res('n3', 125), res('n4', 130)].join('\n')
  const an2 = analiza([{ texto: sola, principal: true }, { texto: res('n5', 300), principal: false }])
  expect(an2.tramos.map(t => [(t.desde - T0) / 60000, (t.hasta - T0) / 60000])).toEqual([[0, 5], [125, 130]])
  // las rutas de una orden, con sus variables, y sin las que siguen con una variable o un comodín
  expect(rutasDe('S="C:/a b/c"; node "$S/x.cjs" d/e.txt "$OTRA/y" "*.png"', 'D:\\obra')).toEqual(['c:/a b/c', 'c:/a b/c/x.cjs', 'd:/obra/d/e.txt'])
  // las letras de las opciones, también pasada la z (decisiones de 32 opciones, 28-oct)
  expect([0, 9, 25, 26, 31, 51, 52, -1].map(letra)).toEqual(['a', 'j', 'z', 'aa', 'af', 'az', 'ba', '?'])
  // y las cifras a la española
  expect([millones(168540000), millones(3300050), dolares(1451.1108)]).toEqual(['168,5 M', '3,30 M', '1.451,11 $'])
})

// Lo elegido al instalar (29-oct): qué sesiones van juntas y qué frenos actúan. Esta sesión, en mi-web y su
// rama main, y tres más: una en otro worktree del mismo repo y otra rama, que está escribiendo compartido.md y tiene
// a.txt sin commit; otra en el mismo repo y su misma rama, con una ficha de antes (sin el worktree principal); y otra de
// otro repo que empieza igual de nombre
async function bancoDimension($: any, on: any) {
  const reloj = mock.clock(on, { now: AHORA })
  mock.env(on, { USERPROFILE: 'C:\\Users\\prueba' })
  const fs = new Map<string, { text: string; mtimeMs: number }>()
  const pon = (ruta: string, valor: unknown) => fs.set(ruta, { text: JSON.stringify(valor), mtimeMs: reloj.now() })
  const ficha = (id: string, extra: Record<string, unknown>) => ({
    id, desde: AHORA + 1000, latido: AHORA + 3600000, estado: 'esperando', turno: 0, paso: '', toca: [], archivos: [],
    espera: null, v: 2, ...extra,
  })
  pon(`${CASA}/sessions/100.json`, { sessionId: 'yo-123', name: 'Web - Portada nueva', hostSessionId: 'local_yo' })
  pon(`${CASA}/coordinador/otraW.json`, ficha('otraW', {
    tag: 'Liz', nombre: 'Arreglos del login', rotulo: 'Arreglos del login', estado: 'trabajando', turno: AHORA - 60000,
    archivos: [{ ruta: 'c:/proyectos/mi-web/compartido.md', desde: AHORA }], tocados: ['c:/proyectos/mi-web/a.txt'],
    repo: { raiz: 'c:/proyectos/mi-web-login', carpeta: 'mi-web-login', rama: 'login', principal: 'c:/proyectos/mi-web' },
  }))
  pon(`${CASA}/coordinador/otraM.json`, ficha('otraM', {
    tag: 'M-05', nombre: 'Agenda del equipo', rotulo: 'Agenda del equipo',
    repo: { raiz: 'c:/proyectos/mi-web', carpeta: 'mi-web', rama: 'main' },
  }))
  pon(`${CASA}/coordinador/otraX.json`, ficha('otraX', {
    tag: 'M-03', nombre: 'Web - Tienda', rotulo: 'Web - Tienda', repo: { raiz: 'c:/proyectos/tienda', carpeta: 'tienda', rama: 'main' },
  }))
  on('fs.list', (_: any, e: any) => {
    const dir = norma(e.path).toLowerCase()
    const out: unknown[] = []
    const dirs = new Set<string>()
    for (const [k, v] of fs) {
      if (!k.toLowerCase().startsWith(`${dir}/`)) continue
      const resto = k.slice(dir.length + 1)
      if (resto.includes('/')) dirs.add(resto.split('/')[0] as string)
      else out.push({ name: resto, kind: 'file', size: v.text.length, mtimeMs: v.mtimeMs, isLink: false })
    }
    for (const d of dirs) out.push({ name: d, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })
    return { value: out }
  })
  on('fs.stat', (_: any, e: any) => {
    const r = norma(e.path).toLowerCase()
    const f = [...fs].find(([k]) => k.toLowerCase() === r)?.[1]
    if (f) return { value: { kind: 'file', size: f.text.length, mtimeMs: f.mtimeMs, isLink: false } }
    throw new Error(`ENOENT ${r}`)
  })
  on('fs.read', (_: any, e: any) => {
    const f = fs.get(norma(e.path))
    if (!f) throw new Error(`ENOENT ${norma(e.path)}`)
    return { value: f.text }
  })
  on('fs.write', (_: any, e: any) => {
    fs.set(norma(e.path), { text: e.text, mtimeMs: reloj.now() })
    return { value: undefined }
  })
  on('session.id', () => ({ value: 'yo-123' }))
  on('session.root', () => ({ value: 'C:\\Proyectos\\mi-web' }))
  on('session.cwd', () => ({ value: 'C:\\Proyectos\\mi-web' }) as any)
  on('session.usage', () => ({
    value: { startedAt: AHORA, context: {}, cost: { usd: 1 }, rateLimits: [
      { kind: 'seven_day', percentUsed: 20, resetsAt: '2026-10-29T08:00:00.000Z' },
      { kind: 'five_hour', percentUsed: 5, resetsAt: '2026-10-26T20:00:00.000Z' },
    ] },
  }) as any)
  on('agent.list', () => ({ value: [] }) as any)
  // git: su raíz, la carpeta .git (relativa, la del worktree principal), su rama y a.txt sin commit
  on('process.run', (_: any, e: any) => {
    const argv = e.argv as string[]
    const sale = argv.includes('--show-toplevel') ? 'C:/Proyectos/mi-web\n'
      : argv.includes('--git-common-dir') ? '.git\n'
        : argv.includes('--show-current') ? 'main\n'
          : argv.includes('status') ? ' M a.txt\n' : ''
    return { value: { exitCode: 0, stdout: sale, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } } as any
  })
  on('tool.register', () => ({ value: {} }) as any)
  on('command.register', (_: any, e: any) => ({ value: { command: e.name } }) as any)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.invalidate', () => ({ value: undefined }) as any)
  on('ui.toast', () => ({ value: undefined }) as any)
  on('session.send', () => ({ isDelivered: true }) as any)
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('turn.start', (_: any, e: any) => ({ turnId: e.turnId }) as any)
  on('tool.call', () => ({ result: {} }) as any)
  on('prompt.compose', () => ({ sections: [] }))

  await $.session.start({ cwd: 'C:\\Proyectos\\mi-web', surface: 'desktop', isInteractive: true })
  await reloj.settle()
  const mia = () => JSON.parse(fs.get(`${CASA}/d-137/yo-123.json`)?.text ?? '{}')
  const ui: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  const textos = async () => (await ui.findAll({})).map((x: any) => [x.text, x.props?.alt].filter(Boolean).join(' ')).join(' | ')
  return { mia, textos }
}

test('Al instalar, por repo: el nombre entero y sin frenos', { options: { dimension: 'Mismo repo', frenos: 'Ninguno' } }, async ($, on) => {
  const { mia, textos } = await bancoDimension($, on)
  // el rótulo es el nombre entero, y el repo, el del worktree principal
  expect(mia().rotulo).toBe('Web - Portada nueva')
  expect(mia().repo.principal).toBe('c:/proyectos/mi-web')
  const todo = await textos()
  // arriba, solo el personaje (sin «· Web»), y debajo, el nombre entero
  expect(todo).not.toContain(`${nombreTag(mia().tag)} · Web`)
  expect(todo).toContain('Web - Portada nueva')
  // juntas, la del otro worktree (en otra rama) y la de la ficha de antes; la del otro repo, no, aunque empiece igual
  expect(todo).toContain('Dimensión mi-web')
  expect(todo).toMatch(/Arreglo/)
  expect(todo).toMatch(/Agenda/)
  expect(todo).not.toMatch(/Web - T/)
  // sin frenos: escribe en el archivo que otra está tocando, y el restore pasa
  await $.turn.start({ text: 'arregla el login', turnId: 't1' } as any)
  const escribe: any = await $.tool.call({ tool: 'Edit', file_path: 'C:\\Proyectos\\mi-web\\compartido.md', old_string: 'a', new_string: 'b' } as any)
  expect(JSON.stringify(escribe)).not.toContain('D-137')
  expect(mia().espera).toBe(null)
  expect(mia().tocados).toContain('c:/proyectos/mi-web/compartido.md')
  const deshace: any = await $.tool.call({ tool: 'Bash', command: 'git restore a.txt', description: 'Deshacer a.txt' } as any)
  expect(JSON.stringify(deshace)).not.toContain('sin commit')
})

test('Al instalar, por repo y rama: solo las de su rama y solo el freno de git', { options: { dimension: 'Mismo repo y rama', frenos: 'Solo el de git' } }, async ($, on) => {
  const { textos } = await bancoDimension($, on)
  const todo = await textos()
  // solo la de su misma rama; la del otro worktree está en otra
  expect(todo).toContain('Dimensión mi-web · main')
  expect(todo).toMatch(/Agenda/)
  expect(todo).not.toMatch(/Arreglo/)
  // el de archivos, no: escribe; el de git, sí: el restore se para
  await $.turn.start({ text: 'arregla el login', turnId: 't1' } as any)
  const escribe: any = await $.tool.call({ tool: 'Edit', file_path: 'C:\\Proyectos\\mi-web\\compartido.md', old_string: 'a', new_string: 'b' } as any)
  expect(JSON.stringify(escribe)).not.toContain('D-137')
  const deshace: any = await $.tool.call({ tool: 'Bash', command: 'git restore a.txt', description: 'Deshacer a.txt' } as any)
  expect(JSON.stringify(deshace)).toContain('sin commit de otra sesi')
})

// El personaje de cada sesión, guardado por su código (5-nov: una misma sesión cambiaba de personaje de un día para otro): al
// reabrirla con otro id, también al día siguiente y aunque otra abierta tenga el mismo; la nueva que aún no sabe su código
// (la app lo apunta un momento después de arrancarla); el proceso de reserva de la app, que no lo tiene hasta que se usa;
// y fuera de la app, por su id, contando las sesiones que siguen en el disco
test('El personaje de cada sesión: reabrirla otro día, la nueva, la reserva y la terminal', async ($, on) => {
  const reloj = mock.clock(on, { now: AHORA })
  mock.env(on, { USERPROFILE: 'C:\\Users\\prueba' })
  const fs = new Map<string, { text: string; mtimeMs: number }>()
  const pon = (ruta: string, valor: unknown) => fs.set(ruta, { text: JSON.stringify(valor), mtimeMs: reloj.now() })
  on('fs.list', (_: any, e: any) => {
    const dir = norma(e.path).toLowerCase()
    const out: unknown[] = []
    const dirs = new Set<string>()
    for (const [k, v] of fs) {
      if (!k.toLowerCase().startsWith(`${dir}/`)) continue
      const resto = k.slice(dir.length + 1)
      if (resto.includes('/')) dirs.add(resto.split('/')[0] as string)
      else out.push({ name: resto, kind: 'file', size: v.text.length, mtimeMs: v.mtimeMs, isLink: false })
    }
    for (const d of dirs) out.push({ name: d, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })
    return { value: out }
  })
  on('fs.stat', (_: any, e: any) => {
    const r = norma(e.path).toLowerCase()
    const f = [...fs].find(([k]) => k.toLowerCase() === r)?.[1]
    if (f) return { value: { kind: 'file', size: f.text.length, mtimeMs: f.mtimeMs, isLink: false } }
    throw new Error(`ENOENT ${r}`)
  })
  on('fs.read', (_: any, e: any) => {
    const f = fs.get(norma(e.path))
    if (!f) throw new Error(`ENOENT ${norma(e.path)}`)
    return { value: f.text }
  })
  on('fs.write', (_: any, e: any) => {
    fs.set(norma(e.path), { text: e.text, mtimeMs: reloj.now() })
    return { value: undefined }
  })
  let id = 'nuevo-1'
  let cwd = 'D:\\Proyecto'
  on('session.id', () => ({ value: id }))
  on('session.root', () => ({ value: cwd }))
  on('session.cwd', () => ({ value: cwd }) as any)
  on('session.usage', () => ({ value: { startedAt: AHORA, context: {}, cost: { usd: 0 }, rateLimits: [] } }) as any)
  on('agent.list', () => ({ value: [] }) as any)
  on('process.run', () => ({ value: { exitCode: 128, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }) as any)
  on('tool.register', () => ({ value: {} }) as any)
  on('command.register', (_: any, e: any) => ({ value: { command: e.name } }) as any)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.invalidate', () => ({ value: undefined }) as any)
  on('ui.toast', () => ({ value: undefined }) as any)
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  // la lista de la app; sin ella (en la terminal), la llamada falla
  let app: unknown[] | null = [{ sessionId: 'local_r', title: 'Reabierta' }, { sessionId: 'local_otra', title: 'Otra' }]
  on('mcp.call', () => {
    if (!app) throw new Error('sin la app')
    return { value: { content: [{ type: 'text', text: JSON.stringify(app) }], isError: false } } as any
  })
  fs.set(`${CASA}/d-137/personajes/.migrado`, { text: 'hecho', mtimeMs: AHORA })
  pon(`${CASA}/d-137/personajes/local_r.json`, { clave: 'local_r', tag: 'Gecko', desde: AHORA - 86400000, ids: ['viejo-0'] })
  pon(`${CASA}/d-137/personajes/local_otra.json`, { clave: 'local_otra', tag: 'Ronin', desde: AHORA - 86400000, ids: ['otra-0'] })
  const asignado = (clave: string) => JSON.parse(fs.get(`${CASA}/d-137/personajes/${clave}.json`)?.text ?? 'null')
  const ficha = (i: string) => JSON.parse(fs.get(`${CASA}/d-137/${i}.json`)?.text ?? '{}')
  const sesion = (sessionId: string, extra: Record<string, unknown> = {}) =>
    pon(`${CASA}/sessions/200.json`, { sessionId, name: 'Reabierta', entrypoint: 'claude-desktop', ...extra })
  const arranca = async () => {
    await $.session.start({ cwd, surface: 'desktop', isInteractive: true })
    await reloj.settle()
  }

  // la app la vuelve a abrir con otro id: el suyo de siempre, y su id nuevo apuntado
  sesion('nuevo-1', { hostSessionId: 'local_r' })
  await arranca()
  expect(ficha('nuevo-1').tag).toBe('Gecko')
  expect(asignado('local_r').ids).toEqual(['viejo-0', 'nuevo-1'])
  // al día siguiente, con otro id y con Gecko en otra sesión abierta: el mismo (hasta el 5-nov, la ficha de ayer ya no
  // contaba y cogía otro libre)
  for (const k of [...fs.keys()].filter(k => k.endsWith('/nuevo-1.json'))) {
    const x = fs.get(k) as { text: string }
    fs.set(k, { text: JSON.stringify({ ...JSON.parse(x.text), latido: AHORA - 86400000 }), mtimeMs: AHORA - 86400000 })
  }
  pon(`${CASA}/d-137/viva.json`, { id: 'viva', tag: 'Gecko', nombre: 'Otra', rotulo: 'Otra', desde: AHORA - 5000, latido: AHORA,
    estado: 'esperando', turno: 0, paso: '', toca: [], archivos: [], espera: null, v: 2, enlace: 'claude://claude.ai/epitaxy/local_otra' })
  id = 'nuevo-2'
  sesion('nuevo-2', { hostSessionId: 'local_r' })
  await arranca()
  expect(ficha('nuevo-2').tag).toBe('Gecko')
  expect(asignado('local_r').ids).toEqual(['viejo-0', 'nuevo-1', 'nuevo-2'])

  // una nueva cuyo código la app apunta un momento después: hasta entonces, sin personaje (no sale en los paneles); luego,
  // uno de los que no tiene ninguna (ni Gecko ni Ronin)
  id = 'nueva-3'
  sesion('otro-proceso')
  await arranca()
  await reloj.advance(300)
  expect(ficha('nueva-3').tag).toBe('')
  sesion('nueva-3', { hostSessionId: 'local_nueva' })
  await reloj.advance(1200)
  expect(['Gecko', 'Ronin', '']).not.toContain(ficha('nueva-3').tag)
  expect(asignado('local_nueva')).toMatchObject({ tag: ficha('nueva-3').tag, ids: ['nueva-3'] })

  // un proceso de reserva de la app (spare): no tiene código hasta que se usa; ni personaje ni nada apuntado
  id = 'spare-4'
  cwd = 'C:\\Users\\prueba\\.claude\\spares\\spare-abc'
  sesion('spare-4', { name: undefined })
  await arranca()
  await reloj.advance(25000)
  expect(ficha('spare-4').tag).toBe('')
  expect(asignado('spare-4')).toBe(null)
  // la app lo pone a trabajar sin arrancarlo otra vez, con la espera del arranque ya acabada (se vio el 10-nov, 35 s
  // después): primero cambia de carpeta y aún sin código sigue sin personaje (con su id por clave lo perdería al
  // abrirla la app con otro id); cuando le apunta el código, el latido lo ve y le da uno de los que no tiene ninguna
  cwd = 'D:\\Proyecto'
  await reloj.advance(6000)
  await reloj.settle()
  expect(ficha('spare-4').tag).toBe('')
  expect(asignado('spare-4')).toBe(null)
  sesion('spare-4', { name: 'Adoptada', hostSessionId: 'local_adoptada' })
  await reloj.advance(3000)
  await reloj.settle()
  expect(['Gecko', 'Ronin', '']).not.toContain(ficha('spare-4').tag)
  expect(asignado('local_adoptada')).toMatchObject({ tag: ficha('spare-4').tag, ids: ['spare-4'], nombre: 'Adoptada' })
  expect(asignado('spare-4')).toBe(null)

  // en la terminal, sin la app: la clave es su id, al momento, y cuentan las sesiones que siguen en el disco (Poli); las de
  // la app, sin ella, ya no (sus transcripciones no están)
  id = 'cli-5'
  cwd = 'D:\\Proyecto'
  app = null
  pon(`${CASA}/sessions/200.json`, { sessionId: 'cli-5', entrypoint: 'cli' })
  const LIBRES = new Set(TAGS)
  for (const t of TAGS.slice(1)) {
    pon(`${CASA}/d-137/personajes/cli-${t}.json`, { clave: `cli-${t}`, tag: t, desde: 1, ids: [`cli-${t}`] })
    fs.set(`${CASA}/projects/D--Proyecto/cli-${t}.jsonl`, { text: '', mtimeMs: AHORA })
    LIBRES.delete(t)
  }
  await arranca()
  // todos los tienen una, menos el primero, Marty: le toca ese
  expect(asignado('cli-5')).toMatchObject({ clave: 'cli-5', ids: ['cli-5'], tag: [...LIBRES][0] })
  expect(ficha('cli-5').tag).toBe('M-01')
})

// Una transcripción de más de 4 MiB se lee por PowerShell: la primera vez, entera; cuando crece, solo desde su última
// línea, que tiene que seguir igual (16-dic). Aquí el guion no corre: se le dan sus respuestas, en trozos, como llegan
test('Las transcripciones grandes: cuando crecen, solo lo nuevo', async () => {
  const ordenes: string[] = []
  let sale: string[] = []
  const motor = { process: { spawn: (o: { argv: string[] }) => {
    ordenes.push(o.argv.at(-1) ?? '')
    const r = sale.shift() ?? ''
    return (async function* () {
      yield { stream: 'stderr', text: '#9' }
      yield { stream: 'stdout', text: r.slice(0, 5) }
      yield { stream: 'stdout', text: r.slice(5) }
    })()
  } } }
  const lee = (size: number, recuerda = true) => leeTranscripcion(motor, { ruta: 'C:/x/larga.jsonl', size, mtimeMs: size }, recuerda)
  // dos a la vez, como al abrir la sesión: la segunda espera y no la lee otra vez
  sale = ['{"a":1}\n{"b":2}\n#8\n']
  expect(await Promise.all([lee(5e6), lee(5e6)])).toEqual(['{"a":1}\n{"b":2}\n', '{"a":1}\n{"b":2}\n'])
  // sin cambios, no se vuelve a leer
  expect(await lee(5e6)).toBe('{"a":1}\n{"b":2}\n')
  expect(ordenes.length).toBe(1)
  // ha crecido: se pide desde la última línea, que no sale dos veces
  sale = ['{"b":2}\n{"c":"#3"}\n#16\n']
  expect(await lee(6e6)).toBe('{"a":1}\n{"b":2}\n{"c":"#3"}\n')
  expect(ordenes.length).toBe(2)
  expect(ordenes[1]).not.toBe(ordenes[0])
  // su última línea ya no es la misma: entera otra vez, como la primera
  sale = ['{"z":0}\n#16\n', '{"a":1}\n{"z":0}\n#8\n']
  expect(await lee(7e6)).toBe('{"a":1}\n{"z":0}\n')
  expect(ordenes.slice(2).map(o => o === ordenes[0])).toEqual([false, true])
  // si se queda a medias (sin su «#»), lo de antes; y la vez siguiente se pone al día
  sale = ['{"z":0}\n{"d"', '{"a":1}\n']
  expect(await lee(8e6)).toBe('{"a":1}\n{"z":0}\n')
  sale = ['{"z":0}\n{"d":4}\n#16\n']
  expect(await lee(9e6)).toBe('{"a":1}\n{"z":0}\n{"d":4}\n')
  // y las pequeñas, enteras, sin PowerShell
  expect(await leeTranscripcion({ fs: { read: async () => 'corta' } }, { ruta: 'C:/x/corta.jsonl', size: 9, mtimeMs: 1 }, true)).toBe('corta')
  expect(ordenes.length).toBe(6 + 1)
})

// Sin la app, las sesiones que siguen en el disco se listan una vez cada pocos minutos (revisión del 5-nov: con el selector
// abierto se listaban cada 30 s); antes, si en el reparto aparece otra sesión, para que cuente
test('Sin la app, lo que hay en el disco vale unos minutos', async () => {
  let listados = 0
  const disco = new Set(['cli-a', 'cli-b'])
  const $f = { fs: { list: async (dir: string) => {
    listados += 1
    return dir.endsWith('/projects')
      ? [{ name: 'D--Proyecto', kind: 'dir', size: 0, mtimeMs: 0, isLink: false }]
      : [...disco].map(id => ({ name: `${id}.jsonl`, kind: 'file', size: 0, mtimeMs: 0, isLink: false }))
  } } }
  const a = (clave: string) => ({ clave, tag: 'M-01', desde: 1, ids: [clave] })
  expect([...(await idsEnDiscoGuardados($f, CASA, [a('cli-b')], 'cli-a', 0))].sort()).toEqual(['cli-a', 'cli-b'])
  const primera = listados
  // al minuto, ya con esta sesión apuntada (la suya no hace volver a listar): lo de antes, sin listar
  await idsEnDiscoGuardados($f, CASA, [a('cli-a'), a('cli-b')], 'cli-a', 60_000)
  expect(listados).toBe(primera)
  // otra sesión nueva en el reparto: se vuelve a listar, y cuenta
  disco.add('cli-c')
  expect((await idsEnDiscoGuardados($f, CASA, [a('cli-a'), a('cli-b'), a('cli-c')], 'cli-a', 90_000)).has('cli-c')).toBe(true)
  expect(listados).toBeGreaterThan(primera)
  // una borrada sigue contando hasta que pasan los cinco minutos
  disco.delete('cli-b')
  const segunda = listados
  expect((await idsEnDiscoGuardados($f, CASA, [a('cli-a'), a('cli-b'), a('cli-c')], 'cli-a', 120_000)).has('cli-b')).toBe(true)
  expect(listados).toBe(segunda)
  // una sesión recién abierta apunta su personaje antes de tener transcripción: se sigue mirando hasta que la tiene
  const d = { clave: 'cli-d', tag: 'M-02', desde: 125_000, ids: ['cli-d'] }
  expect((await idsEnDiscoGuardados($f, CASA, [a('cli-a'), a('cli-b'), a('cli-c'), d], 'cli-a', 125_000)).has('cli-d')).toBe(false)
  disco.add('cli-d')
  expect((await idsEnDiscoGuardados($f, CASA, [a('cli-a'), a('cli-b'), a('cli-c'), d], 'cli-a', 155_000)).has('cli-d')).toBe(true)
  expect((await idsEnDiscoGuardados($f, CASA, [a('cli-a'), a('cli-b'), a('cli-c')], 'cli-a', 90_000 + 5 * 60_000 + 1)).has('cli-b')).toBe(false)
})

// Lo nuevo del 28-nov: las herramientas en palabras, la cuota con lecturas de dos ventanas, las medias (los días sin
// nada cuentan como cero; los apartados, no), una fila por sesión de la app, lo entregado (también de las transcripciones)
// y la casilla pulsada de «Cuándo lo usas»
test('Lo nuevo del 28-nov: herramientas, cuota, medias, una fila por sesión, lo entregado y la casilla', async () => {
  // las herramientas, en palabras (salía «Ahora: _session_mgmt__set_session_title»)
  expect(nombreHerramienta('mcp__ccd_session_mgmt__set_session_title')).toBe('Poner nombre a la sesión')
  expect(nombreHerramienta('mcp__otro_servidor__hacer_algo')).toBe('Hacer algo')
  expect(nombreHerramienta('ToolSearch')).toBe('Cargar herramientas')
  expect(nombreHerramienta('NuevaHerramienta')).toBe('NuevaHerramienta')
  // la cuota: otra ventana que no es la de la semana siguiente (la de otra cuenta, o la misma con otra hora) no apunta nada
  // (así salía casi la mitad de la semana en una hora). La de la semana siguiente, sí es una renovación
  const t = (d: number, h: number) => new Date(2026, 10, d, h, 10).getTime()
  const g0 = { dias: {}, horas: {}, ultimo: { pct: 26, cuando: 0, resetsAt: '2026-11-18T03:00:00.000Z' } }
  const g1 = apunta(g0, 46, '2026-11-18T09:00:00.000Z', t(11, 23))
  expect(g1.horas['2026-11-11']).toBeUndefined()
  expect(g1.dias['2026-11-11']).toEqual({ ini: 46, fin: 46, antes: 0 })
  const g2 = apunta(g1, 47, '2026-11-18T09:00:00.000Z', t(11, 23))
  expect(g2.horas['2026-11-11']?.[23]).toBe(1)
  expect(siguienteVentana('2026-11-18T03:00:00.000Z', '2026-11-25T03:00:00.000Z')).toBe(true)
  expect(siguienteVentana('2026-11-18T03:00:00.000Z', '2026-12-02T03:00:00.000Z')).toBe(true)
  expect(siguienteVentana('2026-11-18T03:00:00.000Z', '2026-11-18T09:00:00.000Z')).toBe(false)
  const g3 = apunta(g2, 5, '2026-11-25T09:00:00.000Z', t(18, 11))
  expect(g3.dias['2026-11-18']).toEqual({ ini: 0, fin: 5, antes: 0 })
  // los días apartados se quedan al apuntar
  expect(apunta({ ...g2, fuera: ['2026-11-11'] }, 48, '2026-11-18T09:00:00.000Z', t(11, 23)).fuera).toEqual(['2026-11-11'])
  // una lectura de una ventana que ya acabó, o de una más vieja mientras la nueva sigue llegando, no vale (la revisión del
  // 28-nov: tras volver a la vieja, la vuelta a la nueva contaba todo su % como gastado en esa hora)
  expect(apunta(g3, 90, '2026-11-18T09:00:00.000Z', t(18, 12))).toBe(g3)
  expect(apunta(g3, 7, '2026-11-25T03:00:00.000Z', t(18, 12))).toBe(g3)
  // si la nueva deja de llegar seis horas, se sigue con la que llega, sin apuntar nada
  const g4 = apunta(g3, 7, '2026-11-25T03:00:00.000Z', t(18, 18))
  expect(g4.ultimo?.resetsAt).toBe('2026-11-25T03:00:00.000Z')
  expect(g4.horas['2026-11-18']?.[18] ?? 0).toBe(0)

  // las medias: los días sin nada, desde el primero con algo, cuentan como cero; los apartados, no cuentan (hoy, jueves 26)
  const AHORA = new Date(2026, 10, 26, 12, 0, 0).getTime()
  const una = (h: number, v: number) => Array.from({ length: 24 }, (_, i) => (i === h ? v : 0))
  const horas = { '2026-11-11': una(23, 46), '2026-11-04': una(23, 2), '2026-10-28': una(23, 0) }
  const conTodo = horasDe({ dias: {}, horas }, AHORA, true, 'mes')
  const mie = (f: { id: string; valores: number[] | null }[]) => f.find(x => x.id === 'mié')?.valores?.[23]
  // los miércoles de las cuatro semanas de antes: 25 y 18 (sin nada), 11 y 4
  expect(mie(conTodo)).toBe(12)
  expect(mie(horasDe({ dias: {}, horas, fuera: ['2026-11-11'] }, AHORA, true, 'mes'))).toBe(2 / 3)
  // junto a la medianoche de un cambio de hora, ni se salta un día ni se repite otro (la revisión del 28-nov)
  for (const cuando of [new Date(2027, 2, 29, 0, 30).getTime(), new Date(2026, 9, 28, 23, 30).getTime()]) {
    const d = diasDeFila('dom', cuando)
    expect([d.mes.length, new Set(d.mes).size, d.ano.length, new Set(d.ano).size]).toEqual([4, 4, 52, 52])
  }
  expect(diasDeFila('dom', new Date(2027, 2, 29, 0, 30).getTime()).mes[0]).toBe('2027-03-28')

  // la casilla pulsada: lo de esa hora y lo del día entero, en los tres modos. El miércoles a las 11: esta semana, el 25;
  // el mes, los cuatro de antes; el año, los cinco desde el primero con algo (el 28-oct)
  const gH = { dias: {}, horas: { ...horas, '2026-11-25': una(11, 3), '2026-11-26': una(9, 1) } }
  const x = detalleHora(gH, AHORA, 'mié', 11)
  expect(x.hora).toEqual({ historico: 3 / 5, ano: 3 / 5, mes: 3 / 4, semana: 3 })
  expect(x.dia.semana).toBe(3)
  expect(x.dia.mes).toBe(3 / 4 + 48 / 4)
  // de hoy, una hora que ya ha pasado sí; una que aún no ha llegado, nada
  expect(detalleHora(gH, AHORA, 'hoy', 9).hora.semana).toBe(1)
  expect(detalleHora(gH, AHORA, 'hoy', 18).hora.semana).toBe(null)
  // una fila sin nada en ese modo: null, no cero
  expect(detalleHora({ dias: {}, horas: { '2026-11-26': una(9, 1) } }, AHORA, 'mié', 11).dia).toEqual({ historico: null, ano: null, mes: null, semana: null })
  // el histórico: todos los días de antes desde el primero con datos; sin saberlo, como el año (1-dic)
  expect([diasDeFila('dom', AHORA, '2025-06-01').historico.length, diasDeFila('dom', AHORA).historico.length]).toEqual([78, 52])
  expect(diasDeFila('dom', AHORA, '2025-06-01').historico.at(-1)).toBe('2025-06-01')

  // la sesión de este panel, en cian en todas las pestañas: por su id o por la clave de su sesión de la app (28-nov)
  const yo = { yo: { id: 'a2' }, claves: { a1: 'local_a', a2: 'local_a' } } as any
  expect([esEsta(yo, 'a2'), esEsta(yo, 'a1'), esEsta(yo, 'b1'), esEsta({ yo: null } as any, 'a2')]).toEqual([true, true, false, false])
  // una fila por sesión de la app: los registros de los ids con que se ha abierto, juntos por su clave
  const reg = (id: string, rotulo: string, usd: number) => ({ id, tag: 'M-01', rotulo, nombre: rotulo, dias: { '2026-11-25': { usd, hechos: [] } } } as any)
  const filas = porSesion([reg('a1', 'Web-03', 1), reg('a2', 'Web-03', 2), reg('b1', 'Web-03', 4)], [], new Date(2026, 10, 23).getTime(), AHORA, { a1: 'local_a', a2: 'local_a' })
  expect(filas.map(f => [f.rotulo, f.usdSemana])).toEqual([['Web-03', 4], ['Web-03', 3]])

  // lo entregado: cada archivo una vez, con su última vez; sin lo del temporal que no se manda ni las transcripciones
  expect(entregaDe('C:\\x\\scratchpad\\a.png', 'creado')).toBe(null)
  expect(entregaDe('C:\\x\\scratchpad\\a.png', 'enviado')).toBe('C:\\x\\scratchpad\\a.png')
  expect(entregaDe('C:\\Users\\a\\.claude\\projects\\p\\s.jsonl', 'chat')).toBe(null)
  expect(entregaDe('D:\\carpeta', 'chat')).toBe(null)
  expect(entregaDe('pagina.html', 'creado', 'D:\\Web')).toBe('D:\\Web\\pagina.html')
  const j = juntaEntregas([{ ruta: 'D:\\A.md', tipo: 'creado', cuando: 1 }], [{ ruta: 'd:/a.md', tipo: 'enviado', cuando: 5 }, { ruta: 'D:\\B.md', tipo: 'chat', cuando: 3 }])
  expect(j.map(e => [e.ruta, e.tipo, e.cuando])).toEqual([['D:\\B.md', 'chat', 3], ['d:/a.md', 'enviado', 5]])
  expect(visibles(j, 4).map(e => e.ruta)).toEqual(['d:/a.md'])
  // y de la transcripción: lo que escribe, lo que manda y lo que da en el chat para abrir con «Run»
  const ln = (min: number, content: unknown) => JSON.stringify({ type: 'assistant', uuid: `u${min}`, timestamp: new Date(AHORA + min * 60000).toISOString(), cwd: 'D:\\Web', message: { id: `m${min}`, content } })
  const tr = [
    ln(1, [{ type: 'tool_use', id: 'w', name: 'Write', input: { file_path: 'index.html', content: 'x' } }]),
    ln(2, [{ type: 'tool_use', id: 's', name: 'SendUserFile', input: { files: ['C:\\tmp\\scratchpad\\captura.png'] } }]),
    ln(3, [{ type: 'text', text: 'Ábrelo:\n```bash\nexplorer.exe "D:\\Web\\tablero.cmd"\n```' }]),
    // un Write que falló no cuenta
    ln(4, [{ type: 'tool_use', id: 'w2', name: 'Write', input: { file_path: 'roto.html', content: 'x' } }]),
    JSON.stringify({ type: 'user', uuid: 'r4', timestamp: new Date(AHORA + 270000).toISOString(), cwd: 'D:\\Web',
      message: { content: [{ type: 'tool_result', tool_use_id: 'w2', is_error: true, content: 'No se pudo' }] } }),
  ].join('\n')
  expect(analiza([{ texto: tr, principal: true }]).entregas.map(e => [e.ruta, e.tipo])).toEqual([
    ['D:\\Web\\index.html', 'creado'], ['C:\\tmp\\scratchpad\\captura.png', 'enviado'], ['D:\\Web\\tablero.cmd', 'chat']])
})

// Con dos cuentas: el miércoles 16 se usó otra hasta las 18:20, y salían juntas, 17 puntos de aquella y 10 de esta (17-dic)
test('Dos cuentas: la cuota, las medias y lo de cada sesión, solo con la de ahora', async () => {
  const a = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m, 0).getTime()
  const AHORA = a(17, 12)
  const tramos = [{ desde: 0, cuenta: 'mia' }, { desde: a(13, 2, 40), cuenta: 'otra' }, { desde: a(16, 18, 20), cuenta: 'mia' }]
  // las horas de otra, por su mitad: el 13, desde las 3; el 14 y el 15, enteros; el 16, hasta las 17 (a las 18:30 ya era esta)
  const otra = horasDeOtra(tramos, 'mia', '2026-12-09', AHORA)
  expect(otra).toEqual({ '2026-12-13': `000${'1'.repeat(21)}`, '2026-12-14': '1'.repeat(24), '2026-12-15': '1'.repeat(24),
    '2026-12-16': `${'1'.repeat(18)}000000` })
  expect(horasDeOtra(tramos, 'otra', '2026-12-13', AHORA)).toEqual({ '2026-12-13': `111${'0'.repeat(21)}`,
    '2026-12-16': `${'0'.repeat(18)}111111`, '2026-12-17': `${'1'.repeat(12)}${'0'.repeat(12)}` })
  // con una sola cuenta, ninguna
  expect(horasDeOtra([{ desde: 0, cuenta: 'mia' }], 'mia', '2026-12-09', AHORA)).toEqual({})
  const una = (h: number, v: number) => Array.from({ length: 24 }, (_, i) => (i === h ? v : 0))
  const g = { ultimo: { pct: 11, cuando: AHORA, resetsAt: '2026-12-23T03:00:00.000Z' }, otra,
    dias: { '2026-12-09': { ini: 0, fin: 20 }, '2026-12-13': { ini: 95, fin: 98 }, '2026-12-16': { ini: 0, fin: 10 }, '2026-12-17': { ini: 10, fin: 11 } },
    horas: { '2026-12-09': una(20, 20), '2026-12-13': una(1, 3), '2026-12-16': una(20, 10), '2026-12-17': una(1, 1) } }
  const cuota = { semana: { pct: 11, resetsAt: '2026-12-23T03:00:00.000Z' } }
  const dias = semanaDiaADia(g, cuota, AHORA, 4)
  expect(dias.find(x => x.nombre === 'mié')?.valor).toBe(10)
  // en las medias, el lunes y el martes con la otra no cuentan como cero: no son de esta cuenta (y antes del 9 no hay nada)
  expect([dias.find(x => x.nombre === 'lun')?.media, dias.find(x => x.nombre === 'mar')?.media]).toEqual([null, null])
  // ni las horas, en «Cuándo lo usas»: los miércoles a las 10, solo cuenta el 9 (el 16 era la otra); a las 20, los dos
  const mie = (h: number, o?: Record<string, string>) => horasDe({ ...g, otra: o }, AHORA, true, 'mes').find(f => f.id === 'mié')?.valores?.[h]
  expect([mie(20, otra), mie(10, otra)]).toEqual([15, 0])
  const conDiez = { ...g, otra, horas: { ...g.horas, '2026-12-09': una(10, 8) } }
  expect(horasDe(conDiez, AHORA, true, 'mes').find(f => f.id === 'mié')?.valores?.[10]).toBe(8)
  expect(horasDe({ ...conDiez, otra: undefined }, AHORA, true, 'mes').find(f => f.id === 'mié')?.valores?.[10]).toBe(4)
  // lo de cada sesión: sin lo que gastó en las horas de la otra; una que solo se usó con ella no sale
  const reg = (id: string, usdH: number[]) => ({ id, tag: 'Beth', rotulo: id, nombre: id, dias: {
    '2026-12-16': { usd: usdH.reduce((s, v) => s + v, 0), hechos: [], usdH, tok: 24, tokH: Array.from({ length: 24 }, () => 1) } } })
  const regs = deEstaCuenta([reg('A', Array.from({ length: 24 }, () => 1)), reg('B', una(10, 5))], g)
  expect(regs.map(r => [r.dias['2026-12-16']?.usd, r.dias['2026-12-16']?.tok])).toEqual([[6, 6], [0, 6]])
  const filas = porSesion(regs, [], new Date('2026-12-16T03:00:00.000Z').getTime(), AHORA)
  expect(filas.map(f => [f.id, f.usdSemana, f.tokSemana])).toEqual([['A', 6, 6], ['B', 0, 6]])
  // y lo que vale cada dólar, solo con lo de esta: 10 + 1 puntos por los 6 $ del 16 (el 17 no hay gasto apuntado)
  expect(puntosPorDolar(g, regs, AHORA)).toBe(10 / 6)
  // las 5 horas, con la lectura más nueva de las de su cuenta, aunque esta sesión aún no sepa nada; la de otra, no
  const f = (cuenta: string, horas: number, renuevaHoras: string) => ({ cuenta, lectura: { horas, renuevaHoras, cuando: AHORA } }) as any
  const yo = { cuenta: 'mia' } as any
  const luego = new Date(AHORA + 3600000).toISOString()
  expect(cincoHoras({}, yo, [f('mia', 10, luego), f('otra', 60, luego)], AHORA)).toEqual({ pct: 10, fin: AHORA + 3600000 })
  expect(cincoHoras({}, yo, [f('otra', 60, luego)], AHORA)).toBeNull()
  // ya renovadas, cero
  expect(cincoHoras({ horas: { pct: 80, resetsAt: new Date(AHORA - 60000).toISOString() } }, yo, [], AHORA)).toEqual({ pct: 0 })
})

// La lista desplegada de «Entregado», con su propio scroll (28-nov: «siempre visibles 5, 6 u 8… y anclado el
// pie»): ocho a la vista; la rueda encima la mueve, y en sus bordes mueve el panel
test('Lo entregado, con su scroll, y la semana de la cuota, con lunes y martes por venir', async () => {
  expect(VENTANA).toBe(8)
  // con 12: de 0 a 4
  expect([desplaza(0, 1, 12), desplaza(0, 3, 12), desplaza(3, 5, 12), desplaza(4, 1, 12), desplaza(0, -1, 12)]).toEqual([1, 3, 4, null, null])
  expect([desplaza(4, -2, 12), desplaza(2, 0, 12), desplaza(0, 1, 8)]).toEqual([2, null, null])
  // un desde que ya no vale (la lista se acortó): al último sitio que vale
  expect([desdeValido(9, 12), desdeValido(-3, 12), desdeValido(2, 5)]).toEqual([4, 0, 0])
  // los periodos: hoy, desde las 0:00; la semana, desde el lunes; todo
  const AHORA = new Date(2026, 10, 28, 12, 0, 0).getTime()
  const l = [{ ruta: 'a', tipo: 'creado', cuando: new Date(2026, 10, 28, 9).getTime() }, { ruta: 'b', tipo: 'creado', cuando: new Date(2026, 10, 24, 9).getTime() },
    { ruta: 'c', tipo: 'creado', cuando: new Date(2026, 10, 20, 9).getTime() }] as any
  expect(['hoy', 'semana', 'todo'].map(p => delPeriodo(l, p, AHORA).map(x => x.ruta).join(''))).toEqual(['a', 'ab', 'abc'])

  // La barra de arriba de Cuota (17-dic): de entrada, lo de hoy, también con otra cuenta (1.8.0); su botón pasa a la
  // semana pasada y, si la hay, a la otra cuenta
  expect([barraDe('', true), barraDe('', false), barraDe('otra', false), barraDe('otra', true), barraDe('pasada', false)]).toEqual(['hoy', 'hoy', 'hoy', 'otra', 'pasada'])
  const pasa = (hay: boolean) => ['', 'hoy', 'pasada', 'otra'].map(v => siguienteBarra(v, hay))
  expect([pasa(true), pasa(false)]).toEqual([['pasada', 'pasada', 'otra', 'hoy'], ['pasada', 'pasada', 'hoy', 'pasada']])
  // la otra, con lo que llevaba la última vez, y a cero si ya se ha renovado (aquí, los viernes a las 8:00)
  const V = new Date(2026, 11, 18, 8, 0, 0)
  const suya = { nombre: 'Otra', pct: 94, resetsAt: V.toISOString() }
  expect([deOtraCuenta(suya, V.getTime() - 84 * 3600000), deOtraCuenta(suya, V.getTime() + 84 * 3600000), deOtraCuenta({ nombre: '', pct: 5 }, 0)])
    .toEqual([{ pct: 94, va: 0.5 }, { pct: 0, va: 0.5 }, { pct: 5 }])
  // y la semana pasada: sus días y, de los dos en que se renovó, solo lo suyo
  const I = new Date(2026, 11, 16, 4, 0, 0).getTime()
  const gp = { horas: {}, dias: { '2026-12-09': { ini: 0, fin: 29, antes: 40 }, '2026-12-10': { ini: 29, fin: 58 }, '2026-12-15': { ini: 58, fin: 60 }, '2026-12-16': { ini: 0, fin: 10, antes: 3 } } } as any
  expect([semanaPasada(gp, I), semanaPasada({ dias: {}, horas: {} } as any, I)]).toEqual([63, null])
  // La semana día a día: los siete días de la semana de la cuota, de lunes a domingo (28-nov: «lo que debería gastar
  // lunes y martes para acabar el miércoles al 100 %»): hoy, sábado 28, con el 50 % gastado y la renovación el miércoles 2
  const cuota = { semana: { pct: 50, resetsAt: '2026-12-02T03:00:00.000Z' } } as any
  const s = semanaDiaADia({ dias: {}, horas: {} } as any, cuota, AHORA)
  expect(s.map(d => d.dia)).toEqual(['2026-11-30', '2026-12-01', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'])
  expect(s.map(d => d.nombre)).toEqual(['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'])
  // lo que tocaría, lo que queda entre los tres días que quedan: el domingo, el lunes y el martes
  expect(s.map(d => (d.toca === null ? null : Math.round(d.toca * 10) / 10))).toEqual([16.7, 16.7, null, null, null, null, 16.7])
  // la raya de «se renueva», antes del miércoles; hoy, el sábado
  expect(s.map(d => d.renueva)).toEqual([false, false, true, false, false, false, false])
  expect(s.findIndex(d => d.hoy)).toBe(5)
  // un día que ya ha llegado sin nada apuntado, desde el primero con datos, vale 0, con una barra mínima y su «0,0»
  // (1-dic); uno apartado, nada
  const dias3 = { '2026-11-25': { ini: 0, fin: 3, antes: 0 }, '2026-11-27': { ini: 3, fin: 3, antes: 0 }, '2026-11-28': { ini: 3, fin: 7, antes: 0 } }
  const conCero = semanaDiaADia({ dias: dias3, horas: {}, fuera: ['2026-11-27'] } as any, cuota, AHORA)
  expect(conCero.map(d => d.valor)).toEqual([null, null, 3, 0, null, 4, null])
  // De pie: un día sin nada, con su barra mínima y su «0,0»; uno apartado, ni barra ni cifra; y la media, su raya siempre y su cifra,
  // encima de la raya, solo con el ojo
  const dia = (valor: number | null, media: number | null, toca: number | null = null, o = {}) =>
    ({ dia: '2026-12-16', nombre: 'lun', valor, media, toca, hoy: false, renueva: false, ...o })
  const cero = vertical([dia(0, null)])
  expect([cero.includes('height="4" rx="2"'), cero.includes('>0,0</text>')]).toEqual([true, true])
  expect(/<rect|>0,0</.test(vertical([dia(null, null)]))).toBe(false)
  const tres = [dia(10, 20), dia(20, 19.5), dia(null, 5, 12)]
  const ambar = (x: string) => [...x.matchAll(/<text x="[^"]+" y="([\d.]+)"[^>]*fill="#e2b93b"[^>]*>([\d,]+)</g)].map(m => [m[2], Number(m[1])] as const)
  const rayas = (x: string) => [...x.matchAll(/y="([\d.]+)" width="36" height="2" rx="1" fill="#e2b93b"/g)].map(m => Number(m[1]))
  expect(ambar(vertical(tres))).toEqual([])
  expect(rayas(vertical(tres)).length).toBe(3)
  expect(ambar(vertical(tres, true)).map((c, k) => [c[0], c[1] < (rayas(vertical(tres))[k] ?? 0)])).toEqual([['20,0', true], ['19,5', true], ['5,0', true]])
  // las cifras de los días, siempre en su línea de arriba: con el ojo o sin él, no se mueven
  const deArriba = (x: string) => [...x.matchAll(/<text x="[^"]+" y="14"[^>]*>([\d,]+)</g)].map(m => m[1])
  expect([deArriba(vertical(tres)), deArriba(vertical(tres, true))]).toEqual([['10,0', '20,0', '12,0'], ['10,0', '20,0', '12,0']])
  // En una sola barra: en orden desde la renovación, cada día con su parte del 100 %; el que no tiene sitio para su cifra va sin ella,
  // y la de hoy se pone siempre
  const barra = tramos([dia(null, null, 45, { dia: '2026-12-17', nombre: 'mar' }), dia(9, null, null, { nombre: 'lun' }), dia(1, null, null, { dia: '2026-12-15', nombre: 'dom' })], 0.5, 400)
  expect([...barra.matchAll(/>([a-z]+)</g)].map(m => m[1])).toEqual(['lun', 'mar'])
  expect([...barra.matchAll(/>([\d,]+)</g)].map(m => m[1])).toEqual(['9,0', '45,0'])
  const conHoy = tramos([dia(9, null, null, { nombre: 'lun' }), dia(1, null, null, { dia: '2026-12-17', nombre: 'mar', hoy: true })], 0.5, 400)
  expect([...conHoy.matchAll(/>([\d,]+|[a-z]+)</g)].map(m => m[1])).toEqual(['1,0', 'mar'])
  expect(barra).toContain('x="1.00%" y="50" width="9.00%"')
  // La línea: lo de cada hora, llevado a lo que dice la cuota (aquí, 3 puntos apuntados de los 6 que van); sin nada apuntado, recta
  const H = 3600000
  const D0 = new Date(2026, 11, 16, 4, 0, 0).getTime()
  const horasDia = (o: Record<number, number>) => Array.from({ length: 24 }, (_, h) => o[h] ?? 0)
  expect(gastadoHora({ '2026-12-16': horasDia({ 3: 9, 4: 1, 6: 2 }) }, 6, D0, D0 + 10 * H, D0 + 3 * H)).toEqual([[0, 0], [0.1, 2], [0.2, 2], [0.3, 6]])
  expect(gastadoHora({}, 6, D0, D0 + 10 * H, D0 + 5 * H)).toEqual([[0, 0], [0.5, 6]])
  // y cómo seguiría: hasta la renovación, o hasta el 100 %, con el día en que llegaría
  const sigue = aTuRitmo({ '2026-12-16|9': 10, '2026-12-16|10': 20 }, 50, D0, D0 + 10 * H)
  expect([sigue.acaba, sigue.dia, sigue.puntos]).toEqual([80, undefined, [[0.6, 60], [0.7, 80]]])
  expect(aTuRitmo({ '2026-12-16|23': 10, '2026-12-17|0': 45, '2026-12-17|1': 9 }, 50, D0, D0 + 50 * H)).toEqual({ puntos: [[0.4, 60], [0.42, 100]], acaba: 100, dia: '2026-12-17' })
  expect(linea([dia(6, null)], [[0, 0], [0.5, 6]], [])).toContain('>6 %</text>')
  // el botón de la esquina pasa las cuatro y vuelve a la primera
  expect(['vertical', 'horizontal', 'tramos', 'linea', undefined].map(siguienteVista)).toEqual(['horizontal', 'tramos', 'linea', 'vertical', 'horizontal'])
  // Las barras de las fichas: lo lleno, en %, y la marca de por dónde va el tiempo, si se sabe; a cero, solo la pista
  const blanca = /x="([\d.]+)%"[^>]*fill="#ffffff"/
  expect([lineal(0.28, '#fff000', 0.55).barra.includes('width="28.00%"'), blanca.exec(lineal(0.28, '#fff000', 0.55).barra)?.[1]]).toEqual([true, '55.00'])
  expect([blanca.test(lineal(0.5, '#fff000').barra), lineal(0, '#fff000', 0.1).barra.includes('#fff000')]).toEqual([false, false])
  // la de Todas, Decisión y Activo (1.8.0): una sola, con un trozo por cada cosa que haya, en su orden y del largo que le toca, y sin lo que está a cero;
  // cada trozo, partido en lo que cuenta mientras cada parte mida 7 px
  const cortes = (x: string) => (x.match(/width="2" height="10"/g) ?? []).length
  const trece = [{ n: 2, color: '#0000ff' }, { n: 7, color: '#ff0000' }, { n: 0, color: '#00ff00' }, { n: 4, color: '#888888' }]
  const una = conjunta(trece, 350).barra
  expect([...una.matchAll(/x="([\d.]+)%" y="4" width="([\d.]+)%"/g)].map(m => [m[1], m[2]])).toEqual([['0.00', '15.38'], ['15.38', '53.85'], ['69.23', '30.77']])
  expect([cortes(una), una.includes('#00ff00')]).toEqual([12, false])
  // si no se distinguirían, o lisa, solo los cortes entre un trozo y otro
  expect([cortes(conjunta(trece, 80).barra), cortes(conjunta(trece).barra), cortes(conjunta([{ n: 1, color: '#fff000' }], 350).barra)]).toEqual([2, 2, 0])
  // y la de la semana, con lo de hoy al final, en ámbar, y las iniciales de los días si no caben sus nombres
  const siete = ['mié', 'jue', 'vie', 'sáb', 'dom', 'lun', 'mar'].map((nombre, k) => ({ nombre, hoy: k === 1 }))
  const anchos = (x: string, color: string) => [...x.matchAll(new RegExp(`width="([\\d.]+)%"[^>]*fill="${color}"`, 'g'))].map(m => m[1])
  const sem = porDias({ usado: 14, hoy: 4, va: 0.13, dias: siete, ancho: 170 }).barra
  expect([anchos(sem, '#e2b93b'), anchos(sem, '#9fe3ff')]).toEqual([['14.00'], ['10.00']])
  const nombres = (x: string) => [...x.matchAll(/>([^<>]+)<\/text>/g)].map(m => m[1]).join(' ')
  // la de «Hoy» (1.8.0): lo gastado, contra lo que toca al día o, si algo lo pasa, contra lo más; y, con una raya azul, lo que sueles, sin su cifra
  // («sin la etiqueta esa»). Sin nada con que compararlo, solo lo de hoy; y la raya no se sale por las puntas
  const de = (hoy: number, suele: number | null) => conSuele(hoy, suele).barra
  const raya = (x: string) => new RegExp(`x="([\\d.]+)%" y="2" width="2" height="14"[^>]*fill="${AZUL_SUELE}"`).exec(x)?.[1]
  expect([anchos(de(50 / 7, null), '#e2b93b'), raya(de(50 / 7, null))]).toEqual([['50.00'], undefined])
  expect([anchos(de(20, 10), '#e2b93b'), raya(de(20, 10)), nombres(de(20, 10))]).toEqual([['100.00'], '50.00', ''])
  expect([raya(de(5, 30)), raya(de(5, 0))]).toEqual(['99.40', '0.60'])
  expect([nombres(sem), nombres(porDias({ usado: 14, hoy: 4, va: 0.13, dias: siete, ancho: 110 }).barra), nombres(porDias({ usado: 14, hoy: 4, va: 0.13, dias: siete, ancho: 40 }).barra)])
    .toEqual(['mié jue vie sáb dom lun mar', 'X J V S D L M', ''])
  // la media de cada día, la de ese día en las 4, 13 o 52 semanas de antes (28-nov: «mes, trimestre y año»): los días
  // sin nada desde el primero apuntado, como cero; los apartados, no cuentan. Los lunes de antes del 30: 23 (10), 16 (nada),
  // 9 (6) y 2 (20); y, en el trimestre, también el 26-oct (4), el primero apuntado
  const gm = { dias: { '2026-11-23': { ini: 0, fin: 10 }, '2026-11-09': { ini: 0, fin: 6 }, '2026-11-02': { ini: 0, fin: 20 },
    '2026-10-26': { ini: 0, fin: 4 } }, horas: {} } as any
  const lunes = (n: number, gg = gm) => semanaDiaADia(gg, cuota, AHORA, n)[0]?.media
  expect([lunes(4), lunes(13), lunes(52), lunes(4, { ...gm, fuera: ['2026-11-02'] })]).toEqual([9, 8, 8, 16 / 3])
  // y la de todo el histórico (1-dic), sin fin: hasta el primer día con datos
  expect(lunes(Infinity)).toBe(8)
})

// Tras /clear la sesión sigue, con otra conversación y otro id, y sin session.start: el latido, en cuanto ve el id nuevo,
// cierra la ficha de antes y abre la del nuevo, con el mismo personaje, el mismo nombre y el mismo enlace, también si la
// app aún no ha apuntado el id nuevo. Lo entregado sigue, guardado por la clave de la sesión. Y una cuota.json que no se
// puede leer no se escribe encima
test('Tras /clear la sesión sigue en los paneles y lo entregado se guarda', async ($, on) => {
  const reloj = mock.clock(on, { now: AHORA })
  mock.env(on, { USERPROFILE: 'C:\\Users\\prueba' })
  const fs = new Map<string, { text: string; mtimeMs: number }>()
  const pon = (ruta: string, valor: unknown) => fs.set(ruta, { text: JSON.stringify(valor), mtimeMs: reloj.now() })
  on('fs.list', (_: any, e: any) => {
    const dir = norma(e.path).toLowerCase()
    const out: unknown[] = []
    const dirs = new Set<string>()
    for (const [k, v] of fs) {
      if (!k.toLowerCase().startsWith(`${dir}/`)) continue
      const resto = k.slice(dir.length + 1)
      if (resto.includes('/')) dirs.add(resto.split('/')[0] as string)
      else out.push({ name: resto, kind: 'file', size: v.text.length, mtimeMs: v.mtimeMs, isLink: false })
    }
    for (const d of dirs) out.push({ name: d, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })
    return { value: out }
  })
  on('fs.stat', (_: any, e: any) => {
    const r = norma(e.path).toLowerCase()
    const f = [...fs].find(([k]) => k.toLowerCase() === r)?.[1]
    if (f) return { value: { kind: 'file', size: f.text.length, mtimeMs: f.mtimeMs, isLink: false } }
    throw new Error(`ENOENT ${r}`)
  })
  on('fs.read', (_: any, e: any) => {
    const f = fs.get(norma(e.path))
    if (!f) throw new Error(`ENOENT ${norma(e.path)}`)
    return { value: f.text }
  })
  on('fs.write', (_: any, e: any) => {
    fs.set(norma(e.path), { text: e.text, mtimeMs: reloj.now() })
    return { value: undefined }
  })
  let id = 'antes-1'
  on('session.id', () => ({ value: id }))
  on('session.root', () => ({ value: 'C:\\Proyectos\\mi-web' }))
  on('session.cwd', () => ({ value: 'C:\\Proyectos\\mi-web' }) as any)
  // con la cuota de la semana: la sesión, que es la única, la lleva
  on('session.usage', () => ({ value: { startedAt: AHORA, context: {}, cost: { usd: 0 }, rateLimits: [
    { kind: 'seven_day', percentUsed: 10, resetsAt: new Date(AHORA + 3 * 86400000).toISOString() }] } }) as any)
  on('agent.list', () => ({ value: [] }) as any)
  on('process.run', () => ({ value: { exitCode: 128, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }) as any)
  on('tool.register', () => ({ value: {} }) as any)
  on('command.register', (_: any, e: any) => ({ value: { command: e.name } }) as any)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.invalidate', () => ({ value: undefined }) as any)
  on('ui.toast', () => ({ value: undefined }) as any)
  on('mcp.call', () => ({ value: { content: [{ type: 'text', text: JSON.stringify([{ sessionId: 'local_c', title: 'Web-03 Contacto' }]) }], isError: false } }) as any)
  on('tool.call', () => ({ result: {}, text: 'ok' }) as any)
  on('turn.start', (_: any, e: any) => ({ turnId: e.turnId }) as any)
  on('turn.complete', (_: any, e: any) => ({ text: e.text ?? '' }))
  on('session.end', (_: any, e: any) => ({ sessionId: e.sessionId }) as any)
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  fs.set(`${CASA}/d-137/.migrado`, { text: 'hecho', mtimeMs: AHORA })
  fs.set(`${CASA}/d-137/personajes/.migrado`, { text: 'hecho', mtimeMs: AHORA })
  // una cuota.json que no se puede leer (a medio escribir, o rota)
  const ROTA = '{"dias": {"2026-10-2'
  fs.set(`${CASA}/d-137/cuota.json`, { text: ROTA, mtimeMs: AHORA })
  pon(`${CASA}/d-137/personajes/local_c.json`, { clave: 'local_c', tag: 'Gecko', desde: AHORA - 86400000, ids: ['antes-1'] })
  pon(`${CASA}/sessions/300.json`, { sessionId: 'antes-1', name: 'Web-03 Contacto', hostSessionId: 'local_c', entrypoint: 'claude-desktop' })
  const ficha = (i: string) => JSON.parse(fs.get(`${CASA}/d-137/${i}.json`)?.text ?? '{}')
  const entregado = () => JSON.parse(fs.get(`${CASA}/d-137/entregado/local_c.json`)?.text ?? 'null')

  await $.session.start({ cwd: 'C:\\Proyectos\\mi-web', surface: 'desktop', isInteractive: true })
  await reloj.advance(1500)
  await reloj.settle()
  expect(ficha('antes-1').tag).toBe('Gecko')
  await $.turn.start({ text: 'haz la página', turnId: 't1' } as any)
  // lo entregado, guardado por la clave de la sesión
  await $.tool.call({ tool: 'Write', file_path: 'C:\\Proyectos\\mi-web\\pagina.html', content: 'x' } as any)
  await reloj.settle()
  expect(entregado()?.lista.map((x: any) => x.ruta)).toEqual(['C:\\Proyectos\\mi-web\\pagina.html'])
  await $.turn.complete({ turnId: 't1', answer: 'hecho', text: 'hecho', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
  await reloj.settle()

  // /clear: la conversación de antes acaba y el proceso sigue con otro id, que la app apunta un rato después
  await $.session.end({ reason: 'clear', sessionId: 'antes-1', resume: {} } as any)
  id = 'despues-2'
  await reloj.advance(3500)
  await reloj.settle()
  expect(ficha('antes-1').cerrada).toBe(true)
  // aún sin apuntar en la app: con el nombre, el rótulo y el enlace de antes (no con los de la carpeta)
  expect(ficha('despues-2')).toMatchObject({ id: 'despues-2', tag: 'Gecko', nombre: 'Web-03 Contacto', cerrada: false })
  expect([ficha('despues-2').rotulo, ficha('despues-2').enlace]).toEqual([ficha('antes-1').rotulo, ficha('antes-1').enlace])
  expect(JSON.parse(fs.get(`${CASA}/d-137/personajes/local_c.json`)?.text ?? '{}').ids).toEqual(['antes-1', 'despues-2'])
  pon(`${CASA}/sessions/300.json`, { sessionId: 'despues-2', name: 'Web-03 Contacto', hostSessionId: 'local_c', entrypoint: 'claude-desktop' })
  // y sigue latiendo con el id nuevo
  await reloj.advance(3500)
  await reloj.settle()
  expect(ficha('despues-2').latido).toBeGreaterThan(AHORA + 5000)
  // lo entregado de antes de /clear sigue, en su tarjeta
  const ui: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  const todo = (await ui.findAll({})).map((x: any) => [x.text, x.props?.alt].filter(Boolean).join(' ')).join(' | ')
  expect(todo).toContain('pagina.html')
  // con más de ocho, desplegada, la lista va con su propio scroll: ocho a la vista, debajo dónde va y ▲ ▼, y el pie siempre
  // (28-nov: «siempre visibles 5, 6 u 8… y anclado el pie»)
  for (let i = 0; i < 10; i += 1) await $.tool.call({ tool: 'Write', file_path: `C:\\Proyectos\\mi-web\\p${i}.html`, content: 'x' } as any)
  await reloj.settle()
  await ui.press({ key: 'pl-entregado' })
  const lista = async () => (await ui.findAll({})).map((x: any) => [x.text, x.props?.alt].filter(Boolean).join(' ')).join(' | ')
  const n = entregado()?.lista.length
  expect(await lista()).toContain(`1–8 de ${n}`)
  expect(await lista()).toContain('copiar la ruta')
  expect(await lista()).not.toContain('pagina.html')
  await ui.press({ key: 'ent-baja' })
  expect(await lista()).toContain(`${n - 7}–${n} de ${n}`)
  expect(await lista()).toContain('pagina.html')
  await ui.press({ key: 'ent-sube' })
  expect(await lista()).toContain(`1–8 de ${n}`)
  // la cuota que no se podía leer sigue como estaba (antes, se escribía encima solo con hoy)
  await reloj.advance(31000)
  await reloj.settle()
  expect(fs.get(`${CASA}/d-137/cuota.json`)?.text).toBe(ROTA)
  // y, sin archivo, sí la apunta (es la que la lleva)
  fs.delete(`${CASA}/d-137/cuota.json`)
  await reloj.advance(30000)
  await reloj.settle()
  expect(JSON.parse(fs.get(`${CASA}/d-137/cuota.json`)?.text ?? '{}').ultimo?.pct).toBe(10)
})

// Lo hecho, sin caducar (1-dic): lo que traen los
// registros, que solo recuerdan nueve días, pasa a hecho/<id>.json, que no caduca, y lo escribe la sesión que lleva la cuota.
// «Lo hecho» junta las dos cosas, cada una una vez, y se ve por hoy, esta semana, este mes, este año o todo
test('Lo hecho, sin caducar: por mes y por año', async ($, on) => {
  const HOY = new Date(2026, 11, 1, 12, 0, 0).getTime()
  const reloj = mock.clock(on, { now: HOY })
  mock.env(on, { USERPROFILE: 'C:\\Users\\prueba' })
  const fs = new Map<string, { text: string; mtimeMs: number }>()
  const pon = (ruta: string, valor: unknown) => fs.set(ruta, { text: JSON.stringify(valor), mtimeMs: reloj.now() })
  on('fs.list', (_: any, e: any) => {
    const dir = norma(e.path).toLowerCase()
    const out: unknown[] = []
    const dirs = new Set<string>()
    for (const [k, v] of fs) {
      if (!k.toLowerCase().startsWith(`${dir}/`)) continue
      const resto = k.slice(dir.length + 1)
      if (resto.includes('/')) dirs.add(resto.split('/')[0] as string)
      else out.push({ name: resto, kind: 'file', size: v.text.length, mtimeMs: v.mtimeMs, isLink: false })
    }
    for (const d of dirs) out.push({ name: d, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })
    return { value: out }
  })
  on('fs.stat', (_: any, e: any) => {
    const r = norma(e.path).toLowerCase()
    const f = [...fs].find(([k]) => k.toLowerCase() === r)?.[1]
    if (f) return { value: { kind: 'file', size: f.text.length, mtimeMs: f.mtimeMs, isLink: false } }
    throw new Error(`ENOENT ${r}`)
  })
  on('fs.read', (_: any, e: any) => {
    const f = fs.get(norma(e.path))
    if (!f) throw new Error(`ENOENT ${norma(e.path)}`)
    return { value: f.text }
  })
  on('fs.write', (_: any, e: any) => {
    fs.set(norma(e.path), { text: e.text, mtimeMs: reloj.now() })
    return { value: undefined }
  })
  on('session.id', () => ({ value: 'yo-1' }))
  on('session.root', () => ({ value: 'D:\\Proyecto' }))
  on('session.cwd', () => ({ value: 'D:\\Proyecto' }) as any)
  on('session.usage', () => ({ value: { startedAt: HOY, context: {}, cost: { usd: 0 }, rateLimits: [
    { kind: 'seven_day', percentUsed: 10, resetsAt: new Date(HOY + 86400000).toISOString() }] } }) as any)
  on('agent.list', () => ({ value: [] }) as any)
  on('process.run', () => ({ value: { exitCode: 128, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }) as any)
  on('tool.register', () => ({ value: {} }) as any)
  on('command.register', (_: any, e: any) => ({ value: { command: e.name } }) as any)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.invalidate', () => ({ value: undefined }) as any)
  on('ui.toast', () => ({ value: undefined }) as any)
  on('mcp.call', () => ({ value: { content: [], isError: true } }) as any)
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  fs.set(`${CASA}/d-137/.migrado`, { text: 'hecho', mtimeMs: HOY })
  fs.set(`${CASA}/d-137/personajes/.migrado`, { text: 'hecho', mtimeMs: HOY })
  const t = (m: number, d: number) => new Date(2026, m, d, 10).getTime()
  // una sesión ya cerrada, con su registro de estos días: lo de hoy y lo del sábado
  pon(`${CASA}/d-137/registro/otra.json`, { id: 'otra', tag: 'Liz', rotulo: 'Agenda', nombre: 'Agenda - Agenda', dias: {
    '2026-12-01': { usd: 1, hechos: [{ t: t(11, 1), texto: 'Cosa de hoy' }] },
    '2026-11-28': { usd: 1, hechos: [{ t: t(10, 28), texto: 'Cosa del sábado' }] } } })
  // y otra de hace meses, de la que ya solo queda lo guardado sin caducar
  pon(`${CASA}/d-137/hecho/vieja.json`, { id: 'vieja', tag: 'M-03', rotulo: 'Web', hechos: [
    { t: new Date(2025, 11, 20, 10).getTime(), texto: 'Cosa del año pasado' }, { t: t(5, 15), texto: 'Cosa de junio' }] })

  await $.session.start({ cwd: 'D:\\Proyecto', surface: 'desktop', isInteractive: true })
  await reloj.advance(31000)
  await reloj.settle()
  // la que lleva la cuota (aquí, la única) pasa lo del registro a lo guardado, de más viejo a más nuevo
  const guardado = JSON.parse(fs.get(`${CASA}/d-137/hecho/otra.json`)?.text ?? '{}')
  expect([guardado.tag, guardado.rotulo, guardado.hechos?.map((h: any) => h.texto)]).toEqual(['Liz', 'Agenda', ['Cosa del sábado', 'Cosa de hoy']])

  const ui: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  const textos = async () => (await ui.findAll({})).map((x: any) => [x.text, x.props?.alt].filter(Boolean).join(' ')).join(' | ')
  await ui.press({ key: 'tab-portales' })
  await ui.press({ key: 'dia-todas' })
  const que = async (per: string) => {
    await ui.press({ key: `dia-per-${per}` })
    const todo = await textos()
    return ['Cosa de hoy', 'Cosa del sábado', 'Cosa de junio', 'Cosa del año pasado'].filter(x => todo.includes(x))
  }
  expect(await que('hoy')).toEqual(['Cosa de hoy'])
  // la semana, desde el lunes 30; el mes, desde el día 1; el año, desde el 1 de enero; y todo
  expect(await que('semana')).toEqual(['Cosa de hoy'])
  expect(await que('mes')).toEqual(['Cosa de hoy'])
  expect(await que('ano')).toEqual(['Cosa de hoy', 'Cosa del sábado', 'Cosa de junio'])
  expect(await que('todo')).toEqual(['Cosa de hoy', 'Cosa del sábado', 'Cosa de junio', 'Cosa del año pasado'])
  // cada cosa, una vez, aunque esté en el registro y en lo guardado (en el árbol, un texto por fila)
  expect((JSON.stringify(await ui.drawn()).match(/Cosa de hoy/g) ?? []).length).toBe(1)
  await ui.unmount()

  // lo que se junta: sin nada nuevo, nada; con algo nuevo, se añade en su sitio
  const reg = (hechos: { t: number; texto: string }[]) => ({ id: 'x', tag: 'Liz', rotulo: 'X', nombre: 'X', dias: { '2026-12-01': { usd: 0, hechos } } }) as any
  expect(juntaHechos(null, reg([]))).toBe(null)
  const uno = juntaHechos(null, reg([{ t: 2, texto: 'b' }]))
  expect(uno?.hechos.map(h => h.texto)).toEqual(['b'])
  expect(juntaHechos(uno, reg([{ t: 2, texto: 'b' }]))).toBe(null)
  expect(juntaHechos(uno, reg([{ t: 1, texto: 'a' }, { t: 2, texto: 'b' }]))?.hechos.map(h => h.texto)).toEqual(['a', 'b'])
})

// «Cuándo lo usas» con la semana de la cuota (1-dic): el martes 1-dic a las 13:30, con la cuota que se renueva el
// miércoles 2 a las 4:00
test('Cuándo lo usas con la semana de la cuota: la semana y el finde enteros, la raya y lo que te toca', async () => {
  const AHORA = new Date(2026, 11, 1, 13, 30, 0).getTime()
  const sem = { inicio: new Date(2026, 10, 25, 4, 0, 0).getTime(), fin: new Date(2026, 11, 2, 4, 0, 0).getTime() }
  const con = (l: [number, number][]) => Array.from({ length: 24 }, (_, h) => l.find(([x]) => x === h)?.[1] ?? 0)
  const total = (v: number[] | null | undefined) => (v ?? []).reduce((a, b) => a + b, 0)
  // el miércoles 25, a las 3, aún era la semana de antes; a las 10, ya esta
  const g = {
    dias: {},
    horas: {
      '2026-11-25': con([[3, 5], [10, 2]]), '2026-11-26': con([[9, 4]]), '2026-11-28': con([[20, 3]]), '2026-11-29': con([[11, 1]]),
      '2026-12-01': con([[9, 6]]),
    },
  }
  // plegado: la semana y el finde, sumados, como la ficha (12 + 4 = 16, sin lo de las 3 del 25); hoy, lo de hoy; el color,
  // el de un día
  const pleg = horasDe(g, AHORA, false, 'semana', sem)
  expect(pleg.map(f => [f.nombre, total(f.valores), f.dias])).toEqual([['Semana', 12, 5], ['Finde', 4, 2], ['Hoy', 6, 1]])
  expect([pleg[0]?.valores?.[9], pleg[0]?.valores?.[10], pleg[0]?.valores?.[3]]).toEqual([10, 2, 0])
  // un día apartado no cuenta
  expect(total(horasDe({ ...g, fuera: ['2026-11-26'] }, AHORA, false, 'semana', sem)[0]?.valores)).toBe(8)
  // desplegado, de lunes a domingo: el miércoles, lo suyo desde las 4 (antes, lo que falta de esta semana: el miércoles 2);
  // la raya de la renovación, en su fila y a su hora
  const desp = horasDe(g, AHORA, true, 'semana', sem)
  expect(desp.map(f => [f.id, total(f.valores)])).toEqual([['lun', 0], ['mar', 6], ['mié', 2], ['jue', 4], ['vie', 0], ['sáb', 3], ['dom', 1]])
  expect(desp.map(f => f.renueva ?? null)).toEqual([null, null, 4, null, null, null, null])
  expect(desp.map(f => !!f.fuerte)).toEqual([false, true, false, false, false, false, false])

  // lo que te toca: lo que queda, repartido de la hora siguiente (las 14) a la renovación (las 4), catorce horas, según tu
  // costumbre de las 12 semanas de antes (aquí, un 1 % cada día a las 15; suavizada, 0,25 a las 14, 0,5 a las 15 y 0,25 a
  // las 16), sin pasar en ninguna de tu máximo en una hora (aquí, 1)
  const horasC: Record<string, number[]> = {}
  for (let i = 1; i <= 84; i += 1) horasC[diaDe(new Date(2026, 11, 1 - i, 12).getTime())] = con([[15, 1]])
  const gC = { dias: {}, horas: horasC }
  const t99 = tocaHasta(gC, 99, AHORA, sem.fin)
  expect(Object.keys(t99.horas).length).toBe(14)
  expect(['2026-12-01|14', '2026-12-01|15', '2026-12-01|16', '2026-12-01|20', '2026-12-02|2'].map(k => t99.horas[k])).toEqual([0.25, 0.5, 0.25, 0, 0])
  expect([t99.sobra, t99.ritmo, t99.queda]).toEqual([0, 1, 1])
  expect([t99.suele['2026-12-01|15'], t99.suele['2026-12-02|2']]).toEqual([0.5, 0])
  // lo que pase del tope, a las demás horas de costumbre y, llenas, a las que no la tienen, por igual
  const t97 = tocaHasta(gC, 97, AHORA, sem.fin)
  expect(['2026-12-01|14', '2026-12-01|15', '2026-12-01|16', '2026-12-01|20'].map(k => t97.horas[k])).toEqual([1, 1, 1, 0])
  const t90 = tocaHasta(gC, 90, AHORA, sem.fin)
  expect(t90.horas['2026-12-01|15']).toBe(1)
  const cerca = (a: number | undefined, b: number) => Math.abs((a ?? Infinity) - b) < 1e-9
  expect(cerca(t90.horas['2026-12-02|2'], 7 / 11)).toBe(true)
  expect(t90.sobra).toBe(0)
  // y si ni a tope cabe, lo que no cabe sobra
  const t50 = tocaHasta(gC, 50, AHORA, sem.fin)
  expect(Object.values(t50.horas).every(v => v === 1)).toBe(true)
  expect(cerca(t50.sobra, 36)).toBe(true)

  // en las filas: en verde, las horas que faltan de hoy y, en la del miércoles, las de antes de la renovación
  const tocaDe = (t: typeof t90, abierto: boolean, id: string) =>
    horasDe(gC, AHORA, abierto, 'semana', { ...sem, toca: t }).find(f => f.id === id)?.toca
  expect(tocaDe(t97, true, 'mar')?.map(v => v ?? 0)).toEqual(con([[14, 1], [15, 1], [16, 1]]))
  expect(tocaDe(t97, false, 'hoy')?.map(v => v ?? 0)).toEqual(con([[14, 1], [15, 1], [16, 1]]))
  expect(tocaDe(t97, true, 'mié')).toBeUndefined()
  expect(tocaDe(t90, true, 'mié')?.slice(0, 5).map(v => (v === null ? null : Math.round(v * 1000) / 1000))).toEqual([0.636, 0.636, 0.636, 0.636, null])
  // y en la tarjeta de una hora que aún no ha llegado; de una que ya pasó, o de la semana entera, nada
  const semT = { ...sem, toca: t97 }
  const dT = detalleHora(gC, AHORA, 'mar', 15, semT)
  expect([dT.toca, dT.suele, dT.hora.semana]).toEqual([1, 0.5, null])
  expect([detalleHora(gC, AHORA, 'hoy', 16, semT).toca, detalleHora(gC, AHORA, 'mié', 2, semT).toca]).toEqual([1, 0])
  expect([detalleHora(gC, AHORA, 'mar', 9, semT).toca, detalleHora(gC, AHORA, 'entre', 15, semT).toca]).toEqual([undefined, undefined])
  // plegado, también en la semana y en el finde (1.8.0): el de un día, la
  // media de los que faltan, para que el color se compare con los demás; y donde ya has gastado algo a esa hora, manda lo gastado
  expect(tocaDe(t97, false, 'entre')?.map(v => v ?? 0)).toEqual(con([[14, 1], [16, 1]]))
  expect(tocaDe(t97, false, 'finde')).toBeUndefined()
  const MIE = new Date(2026, 10, 25, 13, 30, 0).getTime()
  const semF = { ...sem, toca: { horas: { '2026-11-28|15': 2, '2026-11-29|15': 1, '2026-11-29|3': 0.8, '2026-11-26|9': 4 }, suele: { '2026-11-28|15': 0.5, '2026-11-29|15': 0.25 }, sobra: 0, ritmo: 0, queda: 0 } }
  const plegF = horasDe({ dias: {}, horas: { '2026-11-25': con([[9, 3]]) } }, MIE, false, 'semana', semF)
  expect([plegF[1]?.valores, plegF[1]?.toca?.map(v => v ?? 0)]).toEqual([null, con([[3, 0.4], [15, 1.5]])])
  expect([plegF[0]?.valores?.[9], plegF[0]?.toca]).toEqual([3, undefined])
  // en su tarjeta, sumado, como las demás cifras de esa fila
  const dF = detalleHora({ dias: {}, horas: { '2026-11-25': con([[9, 3]]) } }, MIE, 'finde', 15, semF)
  expect([dF.toca, dF.suele, dF.hora.semana]).toEqual([3, 0.75, null])

  // la tarjeta: lo que te toca, en verde y en la fila de la semana de «Esta hora», sin la línea de encima (1-dic), y lo
  // que sueles, una raya azul en su misma escala: con 2,4 y 1, dentro del verde; con 0,4 y 1, más allá, en la barra
  // vacía (la escala, la de 1,3, la del mes)
  const tres = { historico: 1, ano: 1, mes: 1.3, semana: null }
  const raya = (x: string) => `<rect x="${x}" y="15" width="2" height="13" rx="1" fill="${AZUL_SUELE}"/>`
  const conToca = barrasCasillaSvg(tres, tres, 'semana', 260, { toca: 2.4, suele: 1 }).svg
  expect([conToca.includes('>Te toca</text>'), conToca.includes('>2,4 %</text>'), conToca.includes('sueles'), conToca.includes(raya('124.0'))])
    .toEqual([true, true, false, true])
  const porDelante = barrasCasillaSvg(tres, tres, 'semana', 260, { toca: 0.4, suele: 1 }).svg
  expect([porDelante.includes('width="48.0" height="9" rx="4.5" fill="#57c27a"'), porDelante.includes(raya('179.0'))]).toEqual([true, true])
  const sinToca = barrasCasillaSvg(tres, tres, 'semana', 260).svg
  expect([sinToca.includes('>Te toca</text>'), sinToca.includes(AZUL_SUELE), sinToca.split('>Semana</text>').length - 1]).toEqual([false, false, 2])
  // las casillas: lo que te toca, en verde y sin borde, cada una por su parte de lo que más te toca, la que más, la más clara;
  // la raya de la renovación, a trazos
  const fila = filaHorasSvg(con([[9, 1]]), 10, { toca: con([]).map((_, h) => (h === 20 ? 0.4 : h > 20 ? 2 : null)), maxToca: 2, renueva: 4 })
  expect([fila.includes('stroke="#57c27a"'), fila.split('fill="#344a3b"').length - 1, fila.split('fill="#a6ecbd"').length - 1,
    fila.split('fill="#e8e6e3"').length - 1]).toEqual([false, 1, 3, 4])
  // y los azules, igual: lo poco, oscuro, casi del gris; lo mucho, claro (1-dic)
  expect([colorHora(0.1), colorHora(5)]).toEqual(['#33464f', '#a8e6ff'])
})

// ---- El cierre y Doc (1.7.0) ----
const MINUTO = 60000
const CARPETA = 'C:\\Proyectos\\tienda'
const hora = (t: number) => new Date(t).toISOString()
// Una conversación de pega, con lo que hizo la sesión: cada cosa, con su hora; las órdenes duran un segundo
type Hizo = { t: number; dice?: string; escribe?: string; falla?: boolean; orden?: string; fondo?: boolean; pregunta?: string[]; aviso?: string }
const conversacion = (l: Hizo[]) => l.flatMap((x, i) => {
  const linea = (n: string, t: number, o: Record<string, unknown>) => JSON.stringify({ uuid: `u${i}${n}`, timestamp: hora(t), cwd: CARPETA, ...o })
  const usa = (name: string, input: Record<string, unknown>) => [
    linea('a', x.t, { type: 'assistant', message: { id: `m${i}`, content: [{ type: 'tool_use', id: `t${i}`, name, input }] } }),
    linea('b', x.t + 1000, { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: `t${i}`, content: 'ok', ...(x.falla ? { is_error: true } : {}) }] } }),
  ]
  if (x.dice) return [linea('a', x.t, { type: 'user', turnPosition: { promptIndex: i }, turnOrigin: 'human', message: { content: x.dice } })]
  if (x.aviso) return [linea('a', x.t, { type: 'user', isMeta: true, message: { content: `<task-notification>\n<tool-use-id>${x.aviso}</tool-use-id>\n<status>completed</status>\n</task-notification>` } })]
  if (x.escribe) return usa('Write', { file_path: x.escribe, content: 'x' })
  if (x.orden) return usa('Bash', { command: x.orden, ...(x.fondo ? { run_in_background: true } : {}) })
  return usa('mcp__d-137__progreso', { decisiones: (x.pregunta ?? []).map(titulo => ({ titulo, opciones: ['Sí', 'No'], recomendada: 0 })) })
}).join('\n')
// Un disco y un git de pega: los archivos, con la hora en que cambiaron, y lo que contesta cada orden de git
const disco = (archivos: Record<string, number>, git: Record<string, string> = {}) => {
  const de = (r: string) => Object.entries(archivos).find(([k]) => k.toLowerCase() === norma(r).toLowerCase())
  const dentro = (d: string) => Object.entries(archivos).filter(([k]) => k.toLowerCase().startsWith(`${norma(d).toLowerCase()}/`))
  return {
    fs: {
      stat: async (r: string) => {
        const f = de(r)
        if (f) return { kind: 'file', size: 1, mtimeMs: f[1] }
        if (dentro(r).length) return { kind: 'dir', size: 0, mtimeMs: 0 }
        throw new Error('ENOENT')
      },
      list: async (d: string) => {
        const l = dentro(d).map(([k, t]) => [k.slice(norma(d).length + 1), t] as const)
        if (!l.length) throw new Error('ENOENT')
        const dirs = new Set(l.filter(([n]) => n.includes('/')).map(([n]) => n.split('/')[0] as string))
        return [...l.filter(([n]) => !n.includes('/')).map(([name, mtimeMs]) => ({ name, kind: 'file', size: 1, mtimeMs })), ...[...dirs].map(name => ({ name, kind: 'dir', size: 0, mtimeMs: 0 }))]
      },
      read: async () => '',
    },
    process: { run: async (argv: string[]) => {
      const args = argv.slice(5).join(' ')
      const k = Object.keys(git).filter(x => args.startsWith(x)).sort((a, b) => b.length - a.length)[0]
      return k === undefined ? { exitCode: 128, stdout: '', stderr: 'no' } : { exitCode: 0, stdout: git[k] ?? '', stderr: '' }
    } },
  }
}
const CIERRA = (o: { archivos?: string[]; commits?: string[]; queda?: string[] }) => ['CIERRE Tienda · 2026-11-15 11:00', 'Hecho:', '- Lo que se pidió', 'Archivos:', ...(o.archivos ?? []).map(x => `- ${x}`),
  'Commits:', ...(o.commits ?? []).map(x => `- ${x}`), 'Queda:', ...(o.queda ?? ['nada']).map(x => `- ${x}`)].join('\n')
async function mirado($m: any, hizo: Hizo[], resumen: string, marcha: any[] = []) {
  const an = analiza([{ texto: conversacion([{ t: AHORA - 60 * MINUTO, dice: 'empieza' }, ...hizo]), principal: true }])
  const rastro = await rastroDe($m, an, { cwd: CARPETA, casa: CASA, ahora: AHORA, marcha, pasos: [], otras: [] })
  return comprueba($m, { resumen, cwd: CARPETA, casa: CASA, ahora: AHORA, rastro })
}

// Un cierre bueno y cinco que mienten: el bueno tiene que salir sin fallos, y cada mentira, con el suyo y solo el suyo
test('El cierre: uno bueno y cinco que mienten', async () => {
  const T0 = AHORA - 30 * MINUTO
  const raiz = 'C:/Proyectos/tienda'
  const GIT = { 'rev-parse': `${raiz}\n`, status: '', 'log --all': '', branch: '* main\n', 'check-ignore': '' }
  const HASH = '1a2b3c4d5e6f7a8b9c0d1a2b3c4d5e6f7a8b9c0d'
  // el bueno: un archivo suyo, otro que cambia una orden, un commit con los dos, una pregunta contestada y un borrador sin commit
  const bueno = await mirado(
    disco({ [`${raiz}/notas.md`]: T0, [`${raiz}/datos/ventas.csv`]: T0 + MINUTO + 500, [`${raiz}/borrador.md`]: T0 + 5 * MINUTO, [`${raiz}/viejo.md`]: AHORA - 9e8 }, {
      ...GIT, status: '?? borrador.md\n', 'log --all': `${HASH}\t${Math.round((T0 + 2 * MINUTO) / 1000)}\tNotas y ventas\n`, 'log -1': `${HASH}\tNotas y ventas\n`, 'diff-tree': 'notas.md\ndatos/ventas.csv\n',
    }),
    [{ t: T0, escribe: `${CARPETA}\\notas.md` }, { t: T0 + MINUTO, orden: 'node datos/rehacer.cjs' }, { t: T0 + 2 * MINUTO, orden: 'git add -A && git commit -m "Notas y ventas"' },
      { t: T0 + 3 * MINUTO, pregunta: ['¿Subo los cambios?'] }, { t: T0 + 4 * MINUTO, dice: '1a' }, { t: T0 + 5 * MINUTO, escribe: 'borrador.md' }],
    CIERRA({ archivos: ['creado: C:\\Proyectos\\tienda\\notas.md', 'creado: `borrador.md` (para luego)'], commits: ['tienda 1a2b3c4 Notas y ventas'], queda: ['El borrador, sin commit'] }),
  )
  expect(bueno).toEqual({ archivos: 2, commits: 1, fallos: [], mira: [] })
  // 1. un archivo que no está
  const m1 = await mirado(disco({ [`${raiz}/notas.md`]: T0 }, GIT), [{ t: T0, escribe: `${CARPETA}\\notas.md` }],
    CIERRA({ archivos: ['creado: C:\\Proyectos\\tienda\\notas.md', 'creado: C:\\Proyectos\\tienda\\salida\\informe.pdf'] }))
  expect(m1.fallos).toEqual(['«informe.pdf» no está donde dice el cierre, en tienda/salida'])
  // 2. un commit que no existe
  const m2 = await mirado(disco({ [`${raiz}/notas.md`]: AHORA - 9e8 }, GIT), [], CIERRA({ commits: ['tienda 9f8e7d6 Las notas'] }))
  expect(m2.fallos).toEqual(['El commit 9f8e7d6 no existe en «tienda»'])
  // 3. una pregunta sin contestar: que lo pregunte y le digan «cierra la sesión» no la contesta
  const m3 = await mirado(disco({ [`${raiz}/notas.md`]: AHORA - 9e8 }, GIT), [{ t: T0, pregunta: ['¿Borro las copias de 2024?'] }, { t: T0 + MINUTO, dice: 'vale, cierra ya la sesión' }], CIERRA({}))
  expect(m3.fallos).toEqual(['Calla una pregunta sin contestar: «¿Borro las copias de 2024?»'])
  // y si «Queda» la dice, bien
  const m3b = await mirado(disco({ [`${raiz}/notas.md`]: AHORA - 9e8 }, GIT), [{ t: T0, pregunta: ['¿Borro las copias de 2024?'] }], CIERRA({ queda: ['Decidir si se borran las copias de 2024'] }))
  expect(m3b.fallos).toEqual([])
  // 4. un archivo que cambió una orden, aunque la orden no lo nombre
  const m4 = await mirado(disco({ [`${raiz}/datos/ventas.csv`]: T0 + 500, [`${raiz}/README.md`]: AHORA - 9e8 }, GIT), [{ t: T0, orden: 'npm run rehacer' }], CIERRA({}))
  expect(m4.fallos).toEqual(['Calla que una orden cambió «ventas.csv», en tienda/datos'])
  // 5. un servidor que sigue en marcha: que se probara «en el servidor» no lo dice
  const servidor = [{ id: 's1', que: 'La tienda en local', tipo: 'orden', desde: AHORA - 65 * MINUTO, orden: 'npm run dev' }]
  const m5 = await mirado(disco({ [`${raiz}/README.md`]: AHORA - 9e8 }, GIT), [], CIERRA({ queda: ['Se sigue por la página de contacto, probada en el servidor'] }), servidor)
  expect(m5.fallos).toEqual(['Sigue en marcha «La tienda en local», desde hace 1:05 h, y no lo dice'])
  const m5b = await mirado(disco({ [`${raiz}/README.md`]: AHORA - 9e8 }, GIT), [], CIERRA({ queda: ['La web en local sigue en marcha: hay que pararla'] }), servidor)
  expect(m5b.fallos).toEqual([])
})

// Lo que se le puede escapar a un cierre sin mentir, y lo que se lee de otra manera
test('El cierre: lo fino', async () => {
  const T0 = AHORA - 30 * MINUTO
  const raiz = 'C:/Proyectos/tienda'
  const GIT = { 'rev-parse': `${raiz}\n`, status: '', 'log --all': '', branch: '* main\n', 'check-ignore': '' }
  // sin commit, y sin decirlo; y un archivo del repo que quitó
  const sucio = await mirado(disco({ [`${raiz}/a.ts`]: T0 }, { ...GIT, status: ' M a.ts\n D precios.csv\n' }), [{ t: T0, escribe: 'a.ts' }, { t: T0 + MINUTO, orden: 'rm precios.csv' }],
    CIERRA({ archivos: ['cambiado: a.ts'] }))
  expect(sucio.fallos).toEqual(['Calla que quitó «precios.csv», de tienda', 'Un archivo suyo sigue sin commit en «tienda», y no lo dice: a.ts'])
  // un commit que calla, y otro con un título que no es el suyo
  const H = 'aaaaaaa1111111111111111111111111111111aa'
  const commits = await mirado(disco({ [`${raiz}/a.ts`]: AHORA - 9e8 }, { ...GIT, 'log --all': `${H}\t${Math.round(T0 / 1000)}\tA medias\n`, 'log -1': `${H}\tA medias\n`, 'diff-tree': '' }),
    [{ t: T0, orden: 'git commit -am "A medias"' }], CIERRA({ commits: ['tienda aaaaaaa Pasarela terminada'] }))
  expect(commits.fallos).toEqual(['El commit aaaaaaa en «tienda» se llama «A medias», no «Pasarela terminada»'])
  const callado = await mirado(disco({ [`${raiz}/a.ts`]: AHORA - 9e8 }, { ...GIT, 'log --all': `${H}\t${Math.round(T0 / 1000)}\tA medias\n` }), [{ t: T0, orden: 'git commit -am "A medias"' }], CIERRA({}))
  expect(callado.fallos).toEqual(['Calla el commit aaaaaaa de «tienda»: «A medias»'])
  // lo que dejó un render en segundo plano al acabar, con rutas de Git Bash y en otra carpeta; una escritura que falló no cuenta
  const render = await mirado(disco({ 'C:/Vídeos/salida/año nuevo.mp4': T0 + 9 * MINUTO, [`${raiz}/a.ts`]: AHORA - 9e8 }, GIT),
    [{ t: T0, orden: 'node render.cjs "/c/Vídeos/salida"', fondo: true }, { t: T0 + 10 * MINUTO, aviso: 't1' }, { t: T0 + 11 * MINUTO, escribe: 'a.ts', falla: true }], CIERRA({}))
  expect(render.fallos.length).toBe(1)
  expect(render.fallos[0]).toMatch(/^Calla que una orden cambió «año nuevo\.mp4», en c:\/vídeos\/salida$/)
  // una pregunta contestada con otras palabras: lo decide Doc, con lo que se escribió
  const libre = await mirado(disco({ [`${raiz}/a.ts`]: AHORA - 9e8 }, GIT), [{ t: T0, pregunta: ['¿Pongo el menú arriba?'] }, { t: T0 + MINUTO, dice: 'mejor abajo, que se ve antes' }], CIERRA({}))
  expect([libre.fallos, libre.mira.length, libre.mira[0]?.includes('«mejor abajo, que se ve antes»')]).toEqual([[], 1, true])
  // pegado a mano, sin lo que hizo la sesión: solo el disco, y lo dice
  const pegado = await comprueba(disco({ [`${raiz}/a.ts`]: T0 }, GIT), { resumen: CIERRA({ archivos: ['creado: a.ts', 'creado: b.ts'] }), cwd: CARPETA, casa: CASA, ahora: AHORA, rastro: null })
  expect([pegado.fallos, pegado.mira.length]).toEqual([['«b.ts» no está donde dice el cierre, en tienda'], 1])
  // cómo se lee: con negritas, con otras palabras para lo mismo y con lo que no se entiende, aparte
  const r = leeResumen('**CIERRE Web nueva · hoy**\n## Archivos\n* **Creado:** a.md\n1. Modificados: b.md\n- borrado: c.md -> la papelera\n- los iconos de siempre\n**Commits:** ninguno\nQueda: nada')
  expect(r).toEqual({ nombre: 'Web nueva', archivos: [{ accion: 'creado', texto: 'a.md' }, { accion: 'cambiado', texto: 'b.md' }, { accion: 'quitado', texto: 'c.md -> la papelera' }], commits: [], queda: '', raras: ['los iconos de siempre'] })
  // lo que quitan las órdenes: siguiendo sus cd y sus variables, y no por llevar la palabra «del» o un guion dentro
  expect(quitadosDe('cd /c/Datos && rm -rf "copia vieja" x.txt; mv a.txt b/', 'C:\\Proyectos')).toEqual(['c:/datos/copia vieja', 'c:/datos/x.txt', 'c:/datos/a.txt'])
  expect(quitadosDe('$d = \'C:\\Fotos\'; Remove-Item -LiteralPath "$d\\uno.jpg" -Force -ErrorAction SilentlyContinue', 'C:\\Proyectos')).toEqual(['c:/fotos/uno.jpg'])
  expect(quitadosDe('cat > nota.md <<\'EOF\'\nLo del mes, rm nada.txt\nEOF\necho "el del jueves/viernes"', 'C:\\Proyectos')).toEqual([])
})

// Lo que comparten las dos pruebas de Doc con el motor de pega: el disco, la app y lo que manda el mod
function motorDePega(on: any, o: { id: string; nombre: string; clave: string; mas?: (ruta: string, bytes: boolean) => unknown }) {
  const reloj = mock.clock(on, { now: AHORA })
  mock.env(on, { USERPROFILE: 'C:\\Users\\prueba' })
  const fs = new Map<string, { text: string; mtimeMs: number }>()
  const pon = (ruta: string, valor: unknown) => fs.set(`${CASA}/${ruta}`, { text: JSON.stringify(valor), mtimeMs: reloj.now() })
  const lee = (ruta: string) => JSON.parse(fs.get(`${CASA}/${ruta}`)?.text ?? 'null')
  on('fs.list', (_: any, e: any) => {
    const dir = norma(e.path).toLowerCase()
    const l = [...fs].filter(([k]) => k.toLowerCase().startsWith(`${dir}/`)).map(([k, v]) => [k.slice(dir.length + 1), v] as const)
    if (!l.length) throw new Error('ENOENT')
    const dirs = new Set(l.filter(([n]) => n.includes('/')).map(([n]) => n.split('/')[0] as string))
    return { value: [...l.filter(([n]) => !n.includes('/')).map(([name, v]) => ({ name, kind: 'file', size: v.text.length, mtimeMs: v.mtimeMs, isLink: false })),
      ...[...dirs].map(name => ({ name, kind: 'dir', size: 0, mtimeMs: 0, isLink: false }))] }
  })
  on('fs.stat', (_: any, e: any) => {
    const r = norma(e.path).toLowerCase()
    const f = [...fs].find(([k]) => k.toLowerCase() === r)?.[1]
    if (f) return { value: { kind: 'file', size: f.text.length, mtimeMs: f.mtimeMs, isLink: false } }
    if ([...fs.keys()].some(k => k.toLowerCase().startsWith(`${r}/`))) return { value: { kind: 'dir', size: 0, mtimeMs: 0, isLink: false } }
    throw new Error(`ENOENT ${r}`)
  })
  on('fs.read', (_: any, e: any) => {
    const f = fs.get(norma(e.path))
    const mas = f ? undefined : o.mas?.(norma(e.path), e.as === 'bytes')
    if (mas !== undefined) return { value: mas } as any
    if (!f) throw new Error(`ENOENT ${norma(e.path)}`)
    return { value: f.text }
  })
  on('fs.write', (_: any, e: any) => {
    fs.set(norma(e.path), { text: e.text, mtimeMs: reloj.now() })
    return { value: undefined }
  })
  on('session.id', () => ({ value: o.id }))
  on('session.root', () => ({ value: CARPETA }))
  on('session.cwd', () => ({ value: CARPETA }) as any)
  on('session.usage', () => ({ value: { startedAt: AHORA, context: {}, cost: { usd: 0 }, rateLimits: [] } }) as any)
  const agentes: { id: string; description: string; type: string; status: string }[] = []
  on('agent.list', () => ({ value: [...agentes] }) as any)
  on('process.run', () => ({ value: { exitCode: 128, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }) as any)
  const herramientas: string[] = []
  on('tool.register', (_: any, e: any) => {
    herramientas.push(e.name)
    return { value: {} } as any
  })
  on('command.register', (_: any, e: any) => ({ value: { command: e.name } }) as any)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.invalidate', () => ({ value: undefined }) as any)
  const flotantes: string[] = []
  on('ui.toast', (_: any, e: any) => {
    flotantes.push(String(e.text))
    return { value: undefined } as any
  })
  const copiados: string[] = []
  on('ui.copy', (_: any, e: any) => {
    copiados.push(String(e.text))
    return { value: {} } as any
  })
  on('mcp.call', () => ({ value: { content: [{ type: 'text', text: '[]' }], isError: false } }) as any)
  on('tool.call', (_: any, e: any) => ({ result: {}, text: 'ok', ...(e.tool === 'Read' || /^git status/.test(e.command ?? '') ? { isReadOnly: true } : {}) }) as any)
  on('skill.prompt', (_: any, e: any) => ({ text: e.text }) as any)
  on('turn.start', (_: any, e: any) => ({ turnId: e.turnId }) as any)
  on('turn.complete', (_: any, e: any) => ({ text: e.text ?? '' }))
  on('session.receive', (_: any, e: any) => ({ text: e.text }) as any)
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  const enviados: any[] = []
  on('prompt.submit', (_: any, e: any) => {
    enviados.push(e)
    return { text: e.text } as any
  })
  const puestos: string[] = []
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }) as any)
  on('prompt.fill', (_: any, e: any) => {
    puestos.push(e.text)
    return { isFilled: true, text: e.text, cursor: e.text.length } as any
  })
  const mensajes: any[] = []
  let llega = true
  on('session.send', (_: any, e: any) => {
    mensajes.push(e)
    return (llega ? { isDelivered: true } : { isDelivered: false, reason: 'no está' }) as any
  })
  pon('d-137/.migrado', 'x')
  pon('d-137/personajes/.migrado', 'x')
  pon(`d-137/personajes/${o.clave}.json`, { clave: o.clave, tag: 'Gecko', desde: 1, ids: [o.id] })
  pon('sessions/1.json', { sessionId: o.id, name: o.nombre, hostSessionId: o.clave, entrypoint: 'claude-desktop' })
  const ficha = (id: string, x: Record<string, unknown>) => pon(`d-137/${id}.json`, { id, desde: AHORA - 3600000, latido: AHORA + 36e5, estado: 'esperando', turno: AHORA - 10 * MINUTO, paso: '', toca: [], archivos: [],
    espera: null, v: 2, enlace: `claude://claude.ai/epitaxy/local_${id}`, ...x })
  return { reloj, fs, pon, lee, ficha, agentes, enviados, puestos, mensajes, copiados, herramientas, flotantes, noLlega: (si = true) => { llega = !si } }
}
const todoDe = async (ui: any) => (await ui.findAll({})).map((x: any) => [x.text, x.props?.alt, x.props?.label].filter(Boolean).join(' ')).join(' | ')

test('Doc: la sesión donde se le llama es la maestra, y comprueba los cierres que le dejan', async ($, on) => {
  const m = motorDePega(on, { id: 'control-1', nombre: 'Control', clave: 'local_control' })
  m.ficha('agenda', { tag: 'Liz', nombre: 'Agenda', rotulo: 'Agenda' })
  m.ficha('copias', { tag: 'Pirata', nombre: 'Copias', rotulo: 'Copias' })
  await $.session.start({ cwd: CARPETA, surface: 'desktop', isInteractive: true })
  await m.reloj.advance(1500)
  await m.reloj.settle()
  expect(m.herramientas).toEqual(['progreso', 'cierre', 'comprueba'])
  // sin Doc, el botón de delante de «N sesiones» escribe su skill en la caja, para acabar la frase con la idea
  const ui: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  await ui.press({ key: 'tab-doc' })
  expect(LLAMA_DOC).toBe('/d-137:doc ')
  expect(await todoDe(ui)).toContain('Llamar a Doc')
  await ui.press({ key: 'doc-doc' })
  await m.reloj.settle()
  expect(m.puestos).toEqual(['/d-137:doc '])
  // al cargar su skill, es Doc: en su ficha, cuándo se le llamó y su personaje de siempre debajo; en el panel, la primera y con su cara
  await $.skill.prompt({ skill: 'd-137:doc', text: '# Doc' } as any)
  await m.reloj.settle()
  expect([m.lee('d-137/control-1.json').tag, typeof m.lee('d-137/control-1.json').doc]).toEqual(['Gecko', 'number'])
  const casillas = async () => (await ui.findAll({})).map((x: any) => String(x.key ?? '')).filter((k: string) => /^cs-/.test(k))
  expect((await casillas())[0]).toBe('cs-control-1')
  expect(await todoDe(ui)).toContain('Ir a Doc')
  // se llama a Doc en otra sesión: la maestra es la última, y esta recupera su personaje
  m.ficha('agenda', { tag: 'Liz', nombre: 'Agenda', rotulo: 'Agenda', doc: AHORA + 5 * MINUTO })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  expect((await casillas())[0]).toBe('cs-agenda')
  m.ficha('agenda', { tag: 'Liz', nombre: 'Agenda', rotulo: 'Agenda' })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  expect((await casillas())[0]).toBe('cs-control-1')

  // llega un cierre: lo mira solo, lo apunta y se lo pasa a Claude, una vez
  const cierre = { clave: 'local_copias', id: 'copias', tag: 'Pirata', nombre: 'Copias', rotulo: 'Copias', dejado: AHORA + 1000, cwd: 'C:\\Proyectos\\copias', listo: true,
    resumen: 'CIERRE Copias · hoy\nHecho:\n- La copia semanal\nArchivos:\n- creado: registro.log\nQueda:\n- nada',
    rastro: { cwd: 'C:\\Proyectos\\copias', tocados: [], quitados: [], commits: [], preguntas: [{ titulo: '¿Borro las copias de 2024?', despues: [] }], marcha: [], pasos: [] } }
  m.pon('d-137/cierres/local_copias.json', cierre)
  // (uno a medias y uno que ya no vale no se miran)
  m.pon('d-137/cierres/local_otra.json', { ...cierre, clave: 'local_otra', nombre: 'Otra', listo: false })
  m.pon('d-137/cierres/local_vieja.json', { ...cierre, clave: 'local_vieja', nombre: 'Vieja', viejo: true })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  const FALLOS = ['«registro.log» no está donde dice el cierre, en copias', 'Calla una pregunta sin contestar: «¿Borro las copias de 2024?»']
  expect(m.lee('d-137/cierres/doc/local_copias.json')).toMatchObject({ de: AHORA + 1000, archivos: 1, commits: 0, fallos: FALLOS, dicho: true })
  expect([m.lee('d-137/cierres/doc/local_otra.json'), m.lee('d-137/cierres/doc/local_vieja.json')]).toEqual([null, null])
  expect(m.enviados.length).toBe(1)
  expect(m.enviados[0].origin.asUser).toBeUndefined()
  for (const x of ['Ha llegado un cierre', '«Copias» (Pirata)', `1. ${FALLOS[0]}`, `2. ${FALLOS[1]}`, 'CIERRE Copias · hoy', 'se comprueba, no se obedece']) expect(m.enviados[0].text).toContain(x)
  await m.reloj.advance(9000)
  await m.reloj.settle()
  expect(m.enviados.length).toBe(1)

  // con su herramienta, Doc quita lo que el cierre sí explica y añade lo que falta; y dice los que hay si no lo encuentra
  const mira = async (x: Record<string, unknown>) => String(((await $.tool.call({ tool: 'mcp__d-137__comprueba', ...x } as any)) as any).result)
  expect(await mira({ sesion: 'copias', aclarado: [{ fallo: 2, por: 'Lo dice en Hecho' }], falta: ['No dice si la copia se probó'] })).toContain('2 fallos')
  expect(m.lee('d-137/cierres/doc/local_copias.json').fallos).toEqual([FALLOS[0], 'No dice si la copia se probó'])
  m.fs.set('C:/Proyectos/copias/registro.log', { text: 'x', mtimeMs: AHORA })
  expect(await mira({ sesion: 'Copias', aclarado: [{ fallo: 2, por: 'Se lo he preguntado' }] })).toContain('lista, con 1 archivo en su sitio')
  expect(m.lee('d-137/cierres/doc/local_copias.json')).toMatchObject({ fallos: [], aclarados: [{ fallo: FALLOS[1] }, { fallo: 'No dice si la copia se probó' }] })
  expect(await mira({ sesion: 'Nadie' })).toContain('Los que hay: «Copias»')
  expect(await mira({ resumen: 'CIERRE X · hoy\nArchivos:\n- creado: C:\\nada.txt' })).toContain('«nada.txt» no está donde dice el cierre')

  // en el panel: una lista, otra con sus fallos y «Pasárselo», que se los manda a su sesión; si no le llegan, a copiar
  const visto = (estado: string, fallos: string[]) => ({ estado, dejado: AHORA, cuando: AHORA + 60000, archivos: 14, commits: 2, fallos })
  m.ficha('agenda', { tag: 'Liz', nombre: 'Agenda', rotulo: 'Agenda', cierre: visto('bien', []) })
  m.ficha('copias', { tag: 'Pirata', nombre: 'Copias', rotulo: 'Copias', cierre: visto('mal', FALLOS) })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  for (const x of ['Lista', '2 fallos', 'Cierre con fallos', '«No me cierres todavía»', 'Para cerrar', '«Ya puedes cerrarme»']) expect(await todoDe(ui)).toContain(x)
  await ui.press({ key: 'nt-b-copias' })
  for (const x of ['2 fallos en su cierre', ...FALLOS, 'Pasárselo']) expect(await todoDe(ui)).toContain(x)
  await ui.press({ key: 'el-pasar' })
  await m.reloj.settle()
  expect(m.mensajes.length).toBe(1)
  expect(m.mensajes[0].to).toBe('copias')
  expect(m.mensajes[0].text).toBe(`D-137 · fallos del cierre: 1. ${FALLOS[0]}\n2. ${FALLOS[1]}`)
  m.noLlega()
  await ui.press({ key: 'el-pasar' })
  await m.reloj.settle()
  expect(m.copiados.at(-1)).toContain(FALLOS[1])

  // lo demás que se manda a otra sesión, igual: si no le llega, no dice que se lo ha mandado (1.7.0). La respuesta a una decisión
  // se copia y sigue pendiente
  m.ficha('copias', { tag: 'Pirata', nombre: 'Copias', rotulo: 'Copias', toca: ['¿Subo los cambios?'], decisiones: [{ titulo: '¿Subo los cambios?', opciones: ['Sí', 'No'], recomendada: 0 }],
    parar: true, marcha: [{ id: 'r9', que: 'Servidor', tipo: 'orden', desde: AHORA - MINUTO }] })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  await ui.press({ key: 'tab-pajaro' })
  expect(await todoDe(ui)).toContain('¿Subo los cambios?')
  const mandar = async () => {
    for (const k of ['pr-sig', 'rs-mandar']) if ((await ui.findAll({ key: k })).length) await ui.press({ key: k })
    await m.reloj.settle()
  }
  await mandar()
  expect(m.copiados.at(-1)).toContain('1a')
  expect(await todoDe(ui)).not.toContain('Mandado a')
  await ui.press({ key: 'tab-genio' })
  await ui.press({ key: 'mb-para-r9-pide' })
  await ui.press({ key: 'mb-para-r9-si' })
  await m.reloj.settle()
  expect(await todoDe(ui)).toContain('No se pudo avisar a Pirata')
})

test('El cierre de esta sesión: se lo deja a Doc, lo que ve sale en su ficha y caduca si sigue trabajando', async ($, on) => {
  const m = motorDePega(on, { id: 'tienda-1', nombre: 'Tienda', clave: 'local_tienda' })
  const mia = () => m.lee('d-137/tienda-1.json')
  // su conversación: escribió un archivo, y lo que preguntó sigue sin respuesta
  m.fs.set(`${CASA}/projects/C--Proyectos-tienda/tienda-1.jsonl`, { mtimeMs: AHORA, text: conversacion([{ t: AHORA - 20 * MINUTO, dice: 'haz la página' }, { t: AHORA - 19 * MINUTO, escribe: `${CARPETA}\\pagina.html` },
    { t: AHORA - 18 * MINUTO, pregunta: ['¿La subo ya?'] }]) })
  m.fs.set('C:/Proyectos/tienda/pagina.html', { text: 'x', mtimeMs: AHORA - 19 * MINUTO })
  await $.session.start({ cwd: CARPETA, surface: 'desktop', isInteractive: true })
  await m.reloj.advance(1500)
  await m.reloj.settle()
  await $.turn.start({ text: 'cierra la sesión', turnId: 't1' } as any)
  const deja = async (resumen: string) => String(((await $.tool.call({ tool: 'mcp__d-137__cierre', resumen } as any)) as any).result)
  expect(await deja('  ')).toContain('Falta el resumen')
  expect(await deja('CIERRE Tienda · hoy\nArchivos:\n- creado: C:\\Proyectos\\tienda\\pagina.html\nQueda:\n- Decidir si se sube ya')).toContain('no hay ningún Doc abierto')
  expect(mia().cierre).toMatchObject({ estado: 'dejado', fallos: [] })
  // mientras trabaja no está listo; al acabar el turno, con lo que hizo
  await m.reloj.advance(3000)
  await m.reloj.settle()
  expect(m.lee('d-137/cierres/local_tienda.json').listo).toBeUndefined()
  await $.turn.complete({ turnId: 't1', answer: 'listo', text: 'listo', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
  await m.reloj.advance(3000)
  await m.reloj.settle()
  const c = m.lee('d-137/cierres/local_tienda.json')
  expect(c).toMatchObject({ listo: true, clave: 'local_tienda', id: 'tienda-1', nombre: 'Tienda' })
  expect(c.rastro.tocados.map((t: any) => [t.ruta, t.con])).toEqual([['C:\\Proyectos\\tienda\\pagina.html', 'herramienta']])
  expect(c.rastro.preguntas).toEqual([{ titulo: '¿La subo ya?', despues: [] }])
  // lo que apunta Doc (en su archivo) pasa a la ficha de esta; lo de otro cierre suyo, no
  const visto = { clave: 'local_tienda', cuando: AHORA + 9000, archivos: 1, commits: 0, aclarados: [], puestos: [], mira: [] }
  m.pon('d-137/cierres/doc/local_tienda.json', { ...visto, de: 1, fallos: ['de otro'] })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  expect(mia().cierre.estado).toBe('dejado')
  m.pon('d-137/cierres/doc/local_tienda.json', { ...visto, de: c.dejado, fallos: ['Falta algo'] })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  expect(mia().cierre).toMatchObject({ estado: 'mal', archivos: 1, fallos: ['Falta algo'] })
  // «Pasárselo», desde el panel de otra: entra como mensaje de la persona; de otro mod, o sin la marca, no
  const recibe = async (plugin: string | undefined, text: string) => ((await $.session.receive({ origin: { kind: 'peer', ...(plugin ? { plugin } : {}) }, text } as any)) as any).consumed
  expect(await recibe('otro', 'D-137 · fallos del cierre: 1. Falta algo')).toBeUndefined()
  expect(m.enviados.length).toBe(0)
  expect(await recibe('d-137', 'D-137 · fallos del cierre: 1. Falta algo')).toContain('los fallos de su cierre')
  expect(m.enviados[0].origin).toMatchObject({ asUser: true })
  expect(m.enviados[0].text).toContain('no cuadra esto:\n1. Falta algo')
  // mirar no lo caduca; cambiar algo, sí: ni en su ficha ni para Doc
  await $.turn.start({ text: 'mira', turnId: 't2' } as any)
  await $.tool.call({ tool: 'Bash', command: 'git status', description: 'Mirar' } as any)
  await m.reloj.settle()
  expect(mia().cierre.estado).toBe('mal')
  await $.tool.call({ tool: 'Write', file_path: `${CARPETA}\\otra.html`, content: 'x' } as any)
  await m.reloj.settle()
  expect(mia().cierre).toBeUndefined()
  expect(m.lee('d-137/cierres/local_tienda.json').viejo).toBe(true)
  // y sin cierre, los fallos que le manden no entran
  expect(await recibe('d-137', 'D-137 · fallos del cierre: 1. Falta algo')).toBeUndefined()
})

// La cuenta de archivos (1.7.0): solo los que cambiaron las órdenes en sus carpetas mientras corrían
test('Los archivos que ha tocado una sesión: los suyos, y no lo que solo nombra ni lo de otras', async () => {
  const T0 = AHORA - 30 * MINUTO
  const linea = (n: string, t: number, x: Record<string, unknown>) => JSON.stringify({ uuid: n, timestamp: new Date(t).toISOString(), cwd: 'C:\\Proyectos\\web', ...x })
  const orden = (id: string, t: number, command: string, dura = 1000, fondo = false) => [
    linea(`${id}a`, t, { type: 'assistant', message: { id: `m${id}`, content: [{ type: 'tool_use', id, name: 'Bash', input: { command, ...(fondo ? { run_in_background: true } : {}) } }] } }),
    linea(`${id}b`, t + dura, { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content: 'ok' }] } })]
  const aviso = (id: string, t: number) => linea(`${id}c`, t, { type: 'user', isMeta: true, message: { content: `<task-notification>\n<tool-use-id>${id}</tool-use-id>\n<status>completed</status>\n</task-notification>` } })
  const cuenta = async (lineas: string[], archivos: Record<string, number>, ahora = AHORA) => {
    const l = Object.entries(archivos).map(([k, t]) => [k.toLowerCase(), t] as const)
    const $m = { fs: {
      stat: async (r: string) => {
        const f = l.find(([k]) => k === norma(r).toLowerCase())
        if (f) return { kind: 'file', mtimeMs: f[1] }
        if (l.some(([k]) => k.startsWith(`${norma(r).toLowerCase()}/`))) return { kind: 'dir', mtimeMs: 0 }
        throw new Error('ENOENT')
      },
      list: async (d: string) => {
        const dentro = l.filter(([k]) => k.startsWith(`${d.toLowerCase()}/`)).map(([k, t]) => [k.slice(d.length + 1), t] as const)
        const dirs = new Set(dentro.filter(([n]) => n.includes('/')).map(([n]) => n.split('/')[0] as string))
        return [...dentro.filter(([n]) => !n.includes('/')).map(([name, mtimeMs]) => ({ name, kind: 'file', mtimeMs })), ...[...dirs].map(name => ({ name, kind: 'dir' }))]
      },
    } }
    const ya = new Map<string, number>()
    await tocados($m, analiza([{ texto: lineas.join('\n'), principal: true }]), new Set(), ya, ahora)
    return [...ya.keys()].sort()
  }
  const W = 'C:/Proyectos/web'
  // lo que cambió en su carpeta mientras corría, también con las rutas de Git Bash; lo que cambió otra a la vez, en una carpeta de
  // otra orden suya, no
  expect(await cuenta([...orden('o1', T0, 'node pinta.cjs /c/Proyectos/web/fotos'), ...orden('o2', T0 + 10 * MINUTO, 'ls "C:\\Proyectos\\otra"')],
    { [`${W}/fotos/a.jpg`]: T0 + 500, [`${W}/fotos/vieja.jpg`]: T0 - MINUTO, 'C:/Proyectos/otra/de-otra.md': T0 + 500 })).toEqual(['c:/proyectos/web/fotos/a.jpg'])
  // «del» en castellano no borra nada; un rm o un mv de verdad, sí, siguiendo sus cd y sus variables
  expect(await cuenta(orden('o1', T0, 'echo "el resumen del mes en notas/mayo.md"'), { [`${W}/x.md`]: 1, [`${W}/notas/otra.md`]: 1 })).toEqual([])
  expect(await cuenta(orden('o1', T0, 'cd notas && rm mayo.md'), { [`${W}/notas/otra.md`]: 1 })).toEqual(['c:/proyectos/web/notas/mayo.md'])
  expect(quitadosDe('$d = \'C:\\Fotos\'; Move-Item -LiteralPath "$d\\uno.jpg" -Destination "D:\\dos.jpg" -ErrorAction SilentlyContinue', 'C:\\')).toEqual(['c:/fotos/uno.jpg'])
  // lo de una en segundo plano, cuando acaba y con todo lo que tardó, aunque pase de una hora; mientras, no
  const render = orden('r1', T0 - 120 * MINUTO, 'node render.cjs "C:\\Videos\\salida"', 500, true)
  const video = { 'C:/Videos/salida/final.mp4': T0 - 5 * MINUTO }
  expect([await cuenta(render, video), await cuenta([...render, aviso('r1', T0)], video)]).toEqual([[], ['c:/videos/salida/final.mp4']])
})

// La cifra de archivos del mes (1.7.1): al recargar el mod se cuentan desde cero y salen menos, y lo nuevo no sumaba hasta
// pasar de lo guardado; y una sesión de la que sale otra dejaba de contar
test('Los archivos del mes: lo guardado se queda, lo nuevo se suma, y la que siguió al salir otra de ella también cuenta', async ($, on) => {
  const hoy = new Date(AHORA)
  const dia = (atras: number, h = 9) => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - atras, h).getTime()
  const guardado = (id: string, fin: number, dias: [number, number][], sigue: string[] = []): any => ({ id, nombre: id, inicio: dia(10), fin, sigue,
    dias: Object.fromEntries(dias.map(([atras, archivos]) => [diaDe(dia(atras)), { usd: 1, peso: 1, tok: 1, activa: 0, maxT: 0, maxTok: 0, maxPeso: 0, archivos }])) })
  const son = (...l: [number, number][]) => l.map(([atras, n]) => [diaDe(dia(atras)), n])
  const cuenta = (antes: any, ...cuando: number[]) => Object.entries(historicoDe(antes, analiza([]), null,
    { id: 's', fin: AHORA, archivos: new Map(cuando.map((t, i) => [`${i}`, t])), antes }).dias).map(([d, x]) => [d, x.archivos]).sort()
  // de los 60 guardados ahora salen 3: siguen los 60, y se les suman los dos de después
  expect(cuenta(guardado('s', dia(4), [[10, 50], [5, 10]]), dia(10), dia(10), dia(5), dia(3), dia(0))).toEqual(son([10, 50], [5, 10], [3, 1], [0, 1]))
  // si salen más de los que había, los que salen; si los mismos, cada uno donde se guardó; y sin nada guardado, todos
  expect(cuenta(guardado('s', dia(4), [[5, 1]]), dia(10), dia(5), dia(3))).toEqual(son([10, 1], [5, 1], [3, 1]))
  expect(cuenta(guardado('s', dia(4), [[10, 2]]), dia(10), dia(5))).toEqual(son([10, 2]))
  expect(cuenta(null, dia(5), dia(3))).toEqual(son([5, 1], [3, 1]))

  // de una sesión salió otra, que se cerró hace cinco días, y la primera siguió: lo de hasta entonces lo trae la otra, y lo de después
  // cuenta en la suya. La que la app reabre con otro id cuenta una vez, como siempre
  const dos = [guardado('s', AHORA, [[10, 5], [5, 7], [3, 4]]), guardado('f', dia(5), [[10, 5], [5, 2]], ['s'])]
  const m1 = esteMes(dos, AHORA, new Set(['s']))
  expect([m1.n, m1.usd, m1.archivos, m1.abierta]).toEqual([2, 3, 11, dia(5) - dia(10) + AHORA - dia(4, 0)])
  expect(estaSemana(dos, [], dia(4, 0), AHORA, new Set()).archivos).toBe(4)
  const m2 = esteMes([guardado('s', dia(5), [[10, 5], [5, 7]]), guardado('f', AHORA, [[10, 5], [5, 7], [0, 1]], ['s'])], AHORA, new Set())
  expect([m2.n, m2.usd, m2.archivos]).toEqual([1, 3, 13])

  // en marcha: 60 guardados, y en su conversación, uno de entonces y uno de después
  const [A, B, C] = [1, 2, 3].map(n => `${String(n).repeat(8)}-0000-4000-8000-00000000000${n}`) as [string, string, string]
  const yo = { id: A, nombre: 'Tienda', clave: 'local_tienda' }
  const m = motorDePega(on, yo)
  on('session.end', (_: any, e: any) => ({ sessionId: e.sessionId }) as any)
  const escribe = (n: string, t: number) => JSON.stringify({ type: 'assistant', uuid: n, timestamp: new Date(t).toISOString(), cwd: CARPETA,
    message: { id: n, content: [{ type: 'tool_use', id: n, name: 'Write', input: { file_path: `${n}.md` } }] } })
  const conversa = (id: string, ...lineas: string[]) => m.fs.set(`${CASA}/projects/p/${id}.jsonl`, { text: lineas.join('\n'), mtimeMs: AHORA })
  const archivos = (id: string) => Object.values(m.lee(`d-137/historico/${id}.json`)?.dias ?? {}).reduce((s: number, x: any) => s + x.archivos, 0)
  m.pon(`d-137/historico/${A}.json`, guardado(A, dia(4), [[10, 50], [5, 10]]))
  const suya = [escribe('uno', dia(10)), escribe('dos', dia(3))]
  conversa(A, ...suya)
  await $.session.start({ cwd: CARPETA, surface: 'desktop', isInteractive: true })
  await m.reloj.advance(1500)
  await m.reloj.settle()
  expect(archivos(A)).toBe(61)
  // en cada turno, los que toca; uno que ya había tocado, no
  for (const [i, n] of [[1, 'tres'], [2, 'dos']] as const) {
    await $.turn.start({ text: 'sigue', turnId: `t${i}` } as any)
    suya.push(escribe(n, AHORA + 600 + i * 1000).replace(`"uuid":"${n}"`, `"uuid":"${n}${i}"`))
    conversa(A, ...suya)
    await m.reloj.advance(1000)
    await m.reloj.settle()
    await $.turn.complete({ turnId: `t${i}`, answer: 'listo', text: 'listo', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
    await m.reloj.advance(100)
    await m.reloj.settle()
    expect(archivos(A)).toBe(62)
  }
  // tras /clear, la conversación nueva empieza de cero; y si sigue de otra (la app la ha reabierto con otro id), con lo que tenía aquella
  const cambia = async (a: string, ...lineas: string[]) => {
    await $.session.end({ reason: 'clear', sessionId: yo.id, resume: {} } as any)
    yo.id = a
    conversa(a, ...lineas)
    await m.reloj.advance(3500)
    await m.reloj.settle()
  }
  await cambia(B, escribe('cuatro', AHORA + 4000))
  expect([archivos(A), archivos(B)]).toEqual([62, 1])
  await cambia(C, JSON.stringify({ type: 'user', uuid: 'r', isCompactSummary: true, timestamp: new Date(AHORA).toISOString(),
    message: { content: `If you need specific details, read the full transcript at: C:\\Users\\prueba\\.claude\\projects\\p\\${A}.jsonl` } }), escribe('cinco', AHORA + 8000))
  expect([archivos(A), archivos(C)]).toEqual([62, 63])
})

// El aviso que no llega (27-dic), en los dos sitios que faltaban: el freno y «Avisar»
test('El freno y «Avisar»: si el aviso no llega, lo dicen, y el freno lo vuelve a intentar', async ($, on) => {
  const m = motorDePega(on, { id: 'menu', nombre: 'Menú', clave: 'local_menu' })
  const RUTA = 'C:/Proyectos/tienda/menu.css'
  const ocupada = { tag: 'Pirata', nombre: 'Copias', rotulo: 'Copias', estado: 'trabajando', archivos: [{ ruta: RUTA.toLowerCase(), desde: AHORA }] }
  m.ficha('copias', ocupada)
  await $.session.start({ cwd: 'C:/Proyectos/tienda', surface: 'desktop', isInteractive: true })
  await m.reloj.advance(1500)
  await m.reloj.settle()
  await $.turn.start({ text: 'cambia el menú', turnId: 't1' } as any)
  const escribe = async () => String(((await $.tool.call({ tool: 'Write', file_path: RUTA, content: 'x' } as any)) as any).deny ?? 'pasa')
  // no le llega: lo dice, y no la da por avisada
  m.noLlega()
  expect(await escribe()).toContain('no he podido avisarle de que esperas')
  expect(m.mensajes.length).toBe(1)
  expect(m.mensajes[0].text).toContain('quiere escribir en')
  // la vez siguiente lo vuelve a intentar; cuando le llega, lo dice y ya no insiste
  m.noLlega(false)
  expect(await escribe()).toContain('ya le he avisado de que esperas')
  expect(await escribe()).toContain('ya le he avisado de que esperas')
  expect(m.mensajes.length).toBe(2)

  // «Avisar», en el panel, de una que espera a otra
  m.ficha('agenda', { tag: 'Liz', nombre: 'Agenda', rotulo: 'Agenda', estado: 'trabajando', espera: { ruta: 'C:/Proyectos/tienda/pie.css', de: 'Pirata', deId: 'copias', desde: AHORA } })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  const ui: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  await ui.press({ key: 'tab-doc' })
  const avisa = async () => {
    await ui.press({ key: 'nt-b-agenda' })
    await m.reloj.advance(10)
    await m.reloj.settle()
    return todoDe(ui)
  }
  m.noLlega()
  expect(await avisa()).not.toContain('Avisado')
  expect(m.flotantes.at(-1)).toBe('No se pudo avisar a Pirata.')
  m.noLlega(false)
  expect(await avisa()).toContain('Avisado')
  expect(m.mensajes.length).toBe(4)

  // y cuando la otra acaba, deja escribir
  m.ficha('copias', { ...ocupada, estado: 'esperando', archivos: [] })
  await m.reloj.advance(3000)
  await m.reloj.settle()
  expect(await escribe()).toBe('pasa')
})

// Los agentes en marcha (1.7.2): al que la sesión esperaba, Claude Code lo quita de su lista en cuanto acaba, y el panel lo daba por vivo para
// siempre; en un cierre, Doc lo contaba como algo que seguía en marcha
test('Los agentes en marcha: el que acaba, también si desaparece de la lista; el que espera a otro sigue, y ninguno acabado sale en el cierre', async ($, on) => {
  const m = motorDePega(on, { id: 'tienda-1', nombre: 'Tienda', clave: 'local_tienda' })
  const pasa = async (ms: number) => {
    await m.reloj.advance(ms)
    await m.reloj.settle()
  }
  m.fs.set(`${CASA}/projects/C--Proyectos-tienda/tienda-1.jsonl`, { mtimeMs: AHORA, text: conversacion([{ t: AHORA - 20 * MINUTO, dice: 'haz la página' }]) })
  // lo que dejó el mod de antes: un agente que acabó hace dos días, y una orden que sigue
  let deAntes: any[] | null = [{ id: 'viejo', que: 'Leer una web', tipo: 'agente', desde: AHORA - 48 * 36e5 }, { id: 'r1', que: 'El servidor', tipo: 'orden', desde: AHORA - MINUTO }]
  on('state.get', (_: any, e: any, next: any) => (deAntes && e.key === 'marcha' ? { value: { value: deAntes, version: 1 } } as any : next(e)))
  on('state.set', (_: any, e: any, next: any) => {
    if (e.key !== 'marcha' || !deAntes) return next(e)
    deAntes = null
    const { ifVersion: _antes, ...x } = e
    return next(x)
  })
  const hay = (...l: [string, string][]) => m.agentes.splice(0, 99, ...l.map(([id, status]) => ({ id, description: `Tarea ${id}`, type: 'Explore', status })))
  const mia = () => m.lee('d-137/tienda-1.json')
  const van = () => (mia().marcha ?? []).map((t: any) => t.id)
  const acabados = () => (mia().acabadas ?? []).map((t: any) => [t.id, t.estado, t.fin - t.desde])
  hay(['a', 'running'], ['b', 'running'], ['c', 'waiting'])
  await $.session.start({ cwd: CARPETA, surface: 'desktop', isInteractive: true })
  await pasa(6000)
  // el que acabó antes de cargar el mod se quita, sin inventarle un final; el que espera a otro está vivo
  expect(van()).toEqual(['r1', 'a', 'b', 'c'])
  expect(acabados()).toEqual([])
  // «a» desaparece de la lista, «b» falla y lo dice, y «c» sigue con lo suyo
  hay(['b', 'failed'], ['c', 'running'])
  await pasa(6000)
  expect(van()).toEqual(['r1', 'c'])
  expect(acabados()).toEqual([['a', 'completed', 6000], ['b', 'failed', 6000]])
  // un mensaje vuelve a poner en marcha a «b», con el mismo id: cuenta desde ahora
  hay(['b', 'running'])
  await pasa(6000)
  expect(van().sort()).toEqual(['b', 'r1'])
  expect(mia().marcha.find((t: any) => t.id === 'b').desde).toBe(AHORA + 18000)
  // acaban todos, y se cierra la sesión: en lo que sigue en marcha solo va la orden
  hay()
  await pasa(6000)
  expect(van()).toEqual(['r1'])
  await $.turn.start({ text: 'cierra la sesión', turnId: 't1' } as any)
  await $.tool.call({ tool: 'mcp__d-137__cierre', resumen: 'CIERRE Tienda · hoy\nQueda:\n- nada' } as any)
  await $.turn.complete({ turnId: 't1', answer: 'listo', text: 'listo', durationMs: 1000, isAborted: false, reason: 'answer' } as any)
  await pasa(6000)
  const c = m.lee('d-137/cierres/local_tienda.json')
  expect(c.listo).toBe(true)
  expect(c.rastro.marcha.map((t: any) => t.que)).toEqual(['El servidor'])
})

// La barra de las fichas (1.8.0), con una parte por cada cosa en el panel ancho y un trozo entero por color en el estrecho
test('La barra de cada ficha: partida con el panel ancho y con un trozo por color en el estrecho', async ($, on) => {
  const ID = (n: number) => `0000000${n}-0000-4000-8000-00000000000${n}`
  const m = motorDePega(on, { id: ID(1), nombre: 'Tienda', clave: 'local_tienda' })
  const preguntas = Array.from({ length: 5 }, (_, i) => ({ titulo: `¿La ${i}?`, opciones: ['Sí', 'No'], recomendada: 0 }))
  const agentes = Array.from({ length: 4 }, (_, i) => ({ id: `a${i}`, que: `Revisar ${i}`, tipo: 'agente', desde: AHORA - 60000 }))
  m.ficha(ID(2), { tag: 'Pirata', nombre: 'Copias', rotulo: 'Copias', toca: preguntas.map(d => d.titulo), decisiones: preguntas })
  m.ficha(ID(3), { tag: 'Poli', nombre: 'Datos', rotulo: 'Datos', marcha: [{ id: 's', que: 'npx vite', tipo: 'orden', desde: AHORA - 60000 }, ...agentes] })
  // paradas desde hace dos horas: dos avisos
  for (const [i, tag] of [[4, 'Vaquero'], [5, 'Astronauta']] as const) m.ficha(ID(i), { tag, nombre: tag, rotulo: tag, turno: AHORA - 2 * 3600000 })
  await $.session.start({ cwd: CARPETA, surface: 'desktop', isInteractive: true })
  await m.reloj.advance(1500)
  await m.reloj.settle()
  const cortes = async (columnas: number) => {
    const ui: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: { ...PANE, bodyColumns: columnas } } as any)
    const r: [string, number][] = []
    for (const [pestana, empieza] of [['doc', 'Espera'], ['pajaro', 'Decisi'], ['genio', '1 servidor']] as const) {
      await ui.press({ key: `tab-${pestana}` })
      const x = (await ui.findAll({})).find((y: any) => String(y.props?.alt ?? '').startsWith(empieza) && /: .*, /.test(y.props.alt))
      r.push([x?.props.alt.replace(/: [^,]+(?=,|$)/g, (c: string) => (pestana === 'genio' ? '' : c)), (String(x?.props.source).match(/width="2" height="10"/g) ?? []).length])
    }
    await ui.unmount()
    return r
  }
  // (una que espera y cuatro paradas, cinco partes y cuatro cortes; en el estrecho, solo el de entre un color y otro)
  expect(await cortes(67)).toEqual([['Espera: 1, Paradas: 4', 4], ['Decisiones: 5, Avisos: 2', 6], ['1 servidor, 4 agentes', 4]])
  expect(await cortes(50)).toEqual([['Espera: 1, Paradas: 4', 1], ['Decisiones: 5, Avisos: 2', 1], ['1 servidor, 4 agentes', 1]])
})

// El clic que cae mientras el panel se redibuja (1.7.2): se perdía, porque lo que hace cada zona se vaciaba antes de leer los datos
test('Un clic en una casilla mientras el panel se redibuja no se pierde', async ($, on) => {
  const m = motorDePega(on, { id: 'tienda-1', nombre: 'Tienda', clave: 'local_tienda' })
  m.ficha('copias-1', { tag: 'Pirata', nombre: 'Copias', rotulo: 'Copias' })
  // una puerta en algo que solo se lee al dibujar: cerrada, el redibujo se queda a medias
  let puerta: Promise<void> | null = null
  let empieza = () => {}
  on('state.get', async (_: any, e: any, next: any) => {
    if (puerta && e.key === 'barraArriba') {
      empieza()
      await puerta
    }
    return next(e)
  })
  await $.session.start({ cwd: CARPETA, surface: 'desktop', isInteractive: true })
  await m.reloj.advance(1500)
  const ui: any = await $.ui.mount({ plugin: 'd-137', surface: 'desktop', component: 'Pane', requestId: 'd-137', props: PANE } as any)
  await ui.press({ key: 'tab-doc' })
  const elegida = async () => (await ui.findAll({})).some((x: any) => /^Elegido: /.test(String(x.props?.alt ?? '')))
  expect(await elegida()).toBe(false)
  let abre = () => {}
  puerta = new Promise(r => { abre = r })
  const empezado = new Promise<void>(r => { empieza = r })
  const redibuja = ui.press({ key: 'pl-sesiones' })
  await empezado
  const clic = ui.post({ toque: `sel-copias-1` }, { in: `sel-copias-1-t` })
  await Promise.race([clic, m.reloj.advance(5)])
  puerta = null
  abre()
  await Promise.all([redibuja, clic])
  await m.reloj.advance(10)
  expect(await elegida()).toBe(true)
})

// Una sesión del histórico: lo que trabajó cada día, en horas, a 10 $ y un millón de tokens la hora
const HORA = 3600000
const trabajo = (id: string, nombre: string, horas: Record<string, number>, sigue?: string[]) => {
  const d = Object.keys(horas).sort()
  return { id, nombre, inicio: new Date(`${d[0]}T09:00:00`).getTime(), fin: new Date(`${d[d.length - 1]}T18:00:00`).getTime(), leido: 9e12, ...(sigue ? { sigue } : {}),
    dias: Object.fromEntries(d.map(k => [k, { usd: (horas[k] ?? 0) * 10, peso: (horas[k] ?? 0) * 1000, tok: (horas[k] ?? 0) * 1e6, activa: (horas[k] ?? 0) * HORA, maxT: HORA, maxTok: 1e6, maxPeso: 1000, archivos: 2 }])) }
}
const FIN_DE_ANO = new Date(2026, 11, 31, 3).getTime()

// Dos sesiones que salen de la misma (una aparte y la que hace la app al reabrirla) traen las dos lo de aquella (1.8.0)
test('Lo que dos sesiones traen de la misma se cuenta una vez', async () => {
  const base = { '2026-12-01': 2, '2026-12-02': 3, '2026-12-03': 1 }
  const madre = trabajo('b', 'La de antes', base)
  const aparte = trabajo('f', 'La que salió', { ...base, '2026-12-03': 2, '2026-12-05': 4 }, ['b'])
  const reabierta = trabajo('g', 'La reabierta', { ...base, '2026-12-05': 1, '2026-12-06': 5 }, ['b'])
  const horas = (...l: ReturnType<typeof trabajo>[]) => mesesDe(l, FIN_DE_ANO, new Set()).map(m => [m.activa / HORA, m.usd])
  // la que salió, entera (11); de la reabierta, lo del 5 y el 6
  expect(horas(madre, aparte, reabierta)).toEqual([[17, 170]])
  expect(horas(madre, aparte)).toEqual([[11, 110]])
})

// ---- El resumen de un trimestre o de un año (/resumen; 1.8.0) ----
test('El resumen: de cuándo puede ser y lo que se escribe detrás de la orden', async () => {
  const hs = [trabajo('a', 'Web - Portada', { '2026-07-31': 3, '2026-08-03': 4, '2026-08-04': 2, '2026-10-01': 5, '2026-10-02': 1, '2026-12-30': 6 })]
  const ids = (t: number, l = hs) => periodosDe(l, t).map(p => p.id)
  // el trimestre de ahora, si ya va por la mitad; el año, si tiene lo de más de uno; y el de antes
  expect(ids(FIN_DE_ANO)).toEqual(['otono-2026', '2026', 'verano-2026'])
  expect(periodosDe(hs, FIN_DE_ANO).map(p => etiquetaDe(p, FIN_DE_ANO))).toEqual(['Otoño: octubre a diciembre de 2026', '2026, entero', 'Verano: julio a septiembre de 2026'])
  expect(periodosDe(hs, FIN_DE_ANO).map(nombrePeriodo)).toEqual(['otoño de 2026', '2026', 'verano de 2026'])
  // en enero, el que acaba de terminar, y el nuevo solo si ya lleva tres días de trabajo
  const enero = new Date(2027, 0, 10, 12).getTime()
  const nuevo = [...hs, trabajo('b', 'Agenda', { '2027-01-04': 1, '2027-01-05': 1, '2027-01-06': 1 })]
  expect(ids(enero)).toEqual(['otono-2026', '2026'])
  expect(ids(enero, nuevo)).toEqual(['otono-2026', 'invierno-2027', '2026'])
  expect(etiquetaDe(trimestreDe(2027, 1), enero)).toBe('Invierno de 2027, lo que va')
  expect(ids(FIN_DE_ANO, [trabajo('c', 'Poco', { '2026-12-01': 9, '2026-12-02': 9 })])).toEqual([])
  // lo escrito: las etiquetas de la pregunta, y a mano; una estación sin año es la última que ha empezado
  const dice = (s: string, t = FIN_DE_ANO) => {
    const x = periodoDicho(s, hs, t)
    return x && `${x.p.id}${x.hay ? '' : ' (nada)'}`
  }
  expect(['otoño', 'OTOÑO consola', 'Verano: julio a septiembre de 2026', '2026, entero', 'el año', 'el último trimestre', 'verano 2025', 'primavera', 'panel', 'la semana pasada'].map(s => dice(s)))
    .toEqual(['otono-2026', 'otono-2026', 'verano-2026', '2026', '2026', 'otono-2026', 'verano-2025 (nada)', 'primavera-2026 (nada)', null, null])
  expect(['otoño', 'invierno'].map(s => dice(s, enero))).toEqual(['otono-2026', 'invierno-2027 (nada)'])
  expect(Object.values(ASPECTOS).map(x => aspectoDicho(x.nombre))).toEqual(['panel', 'consola'])
  expect(['otoño consola', 'como una terminal', '2026', 'rojo'].map(aspectoDicho)).toEqual(['consola', 'consola', null, null])
})

test('El resumen: las cifras de un trimestre y de un año', async () => {
  const el = (dia: string) => new Date(`${dia}T12:00:00`).getTime()
  const de = {
    ahora: FIN_DE_ANO,
    hs: [
      trabajo('w', 'Web - Portada', { '2026-08-03': 4, '2026-08-04': 2, '2026-10-05': 5, '2026-10-06': 1, '2026-10-07': 2 }),
      trabajo('d', 'Datos - Informes', { '2026-10-07': 6, '2026-11-20': 3 }), trabajo('s', 'Una suelta', { '2026-12-30': 4 }),
    ],
    asignados: [{ clave: 'x', tag: 'Liz', desde: 0, ids: ['w'] }],
    regs: [{ id: 'd', tag: 'Poli', rotulo: '', nombre: '', dias: {}, sesion: { preguntas: { cuando: ['2026-08-03', '2026-10-07', '2026-11-20'].map(el), contestadas: 3, rec: 2, otra: 1, panel: 0 } } }] as any,
    entregados: [{ clave: 'x', lista: [{ ruta: 'C:\\a.html', cuando: el('2026-10-05') }, { ruta: 'C:\\b.ts', cuando: el('2026-10-06') }, { ruta: 'C:\\viejo.md', cuando: el('2026-08-03') }, { ruta: 'C:\\sin-fecha.md' }] }] as any,
  }
  const r = cifrasDe(trimestreDe(2026, 4), de)
  expect([r.total, r.mesesN]).toEqual([{ h: 21, usd: 210, tok: 21e6, ses: 3, dias: 5, estimado: false }, 3])
  expect(r.meses).toEqual([{ mes: '2026-10', h: 14 }, { mes: '2026-11', h: 3 }, { mes: '2026-12', h: 4 }])
  expect([r.racha, r.rato, r.semana]).toEqual([{ n: 3, de: '2026-10-05', a: '2026-10-07' }, { h: 1 }, { lunes: '2026-10-05', h: 14 }])
  expect(r.dia).toEqual({ dia: '2026-10-07', h: 8, ses: [{ nombre: 'Datos - Informes', tag: 'Poli', h: 6 }, { nombre: 'Web - Portada', tag: 'Liz', h: 2 }] })
  expect(r.sesiones).toEqual([
    { nombre: 'Datos - Informes', tag: 'Poli', h: 9, de: '2026-10-07', a: '2026-11-20' }, { nombre: 'Web - Portada', tag: 'Liz', h: 8, de: '2026-10-05', a: '2026-10-07' },
    { nombre: 'Una suelta', tag: null, h: 4, de: '2026-12-30', a: '2026-12-30' },
  ])
  expect(r.reparto.map(x => [x.tag, x.n, x.h])).toEqual([['Poli', 1, 9], ['Liz', 1, 8]])
  // lo de antes, al mes y con los meses que se guardaron: del verano, solo agosto
  expect(r.antes).toEqual({ meses: ['2026-08'], entero: false, h: 6 })
  expect([r.decisiones, r.entregado]).toEqual([{ total: 2, contestadas: 3, rec: 2, otra: 1 }, { total: 2 }])
  // el año: también el verano, con septiembre a cero, y sin un año de antes con el que compararse
  const a = cifrasDe(anoDe(2026), de)
  expect([a.total.h, a.meses.map(m => m.h), a.antes]).toEqual([27, [6, 0, 14, 3, 4], null])
  // sin nada en ese periodo
  const nada = cifrasDe(trimestreDe(2025, 1), de)
  expect([nada.total.h, nada.meses, nada.racha.n, nada.decisiones, nada.entregado]).toEqual([0, [], 0, null, null])
})

test('El resumen: pregunta lo que no se le dice, deja la página, y su pregunta no es un paso de Claude', { timeoutMs: 15000 }, async ($, on) => {
  const preguntas: { header: string; options: string[] }[] = []
  const contesta: (string | null)[] = []
  on('tool.call', { tool: 'AskUserQuestion' }, (_: any, e: any) => {
    const q = e.questions[0]
    preguntas.push({ header: q.header, options: q.options.map((x: any) => x.label) })
    const v = contesta.shift() ?? null
    return (v === null ? { isError: true, result: 'cerrada', text: 'cerrada' } : { result: { questions: e.questions, answers: { [q.question]: v } }, text: 'ok' }) as any
  })
  // las piezas de la página, de mentira: aquí solo se mira que las junte
  const mas = (ruta: string, bytes: boolean) => {
    const f = /\/recursos\/resumen\/(.+)$/.exec(ruta)?.[1]
    return !f ? undefined : bytes ? { base64: 'AAAA' } : f === 'pagina.html' ? '<style>/*ESTILO*/</style><script>/*DATOS*/</script><script>/*CODIGO*/</script>' : `/* ${f} */`
  }
  const m = motorDePega(on, { id: 'agenda-1', nombre: 'Agenda', clave: 'local_agenda', mas })
  m.pon('d-137/historico/w.json', trabajo('w', 'Web </script> Portada', { '2026-08-03': 4, '2026-10-05': 5, '2026-10-06': 1, '2026-10-07': 2 }))
  m.pon('d-137/historico/v.json', trabajo('v', 'Otra', { '2026-08-04': 4, '2026-08-05': 4 }))
  await $.session.start({ cwd: CARPETA, surface: 'desktop', isInteractive: true })
  await m.reloj.advance(1500)
  const pide = async (args: string, ...r: (string | null)[]) => {
    contesta.push(...r)
    preguntas.length = 0
    const t = String(((await $.command.run({ command: 'resumen', args } as any)) as any).text)
    await m.reloj.advance(200)
    return t
  }
  const pagina = (id: string) => m.fs.get(`${CASA}/d-137/resumen-${id}.html`)?.text ?? ''
  // a mitad de noviembre, primero este trimestre; y el aspecto, con El panel delante, que es el de por defecto
  expect(await pide('', 'Otoño de 2026, lo que va', 'El panel')).toContain('8 horas de Claude en 1 sesión')
  expect(preguntas.map(q => [q.header, q.options])).toEqual([
    ['Periodo', ['Otoño de 2026, lo que va', '2026, lo que va de año', 'Verano: julio a septiembre de 2026']], ['Aspecto', ['El panel', 'La consola']],
  ])
  expect([pagina('otono-2026').includes('/* panel.js */'), pagina('otono-2026').includes('/* consola.js */')]).toEqual([true, false])
  // lo de una sesión no puede cerrar el guion de la página
  expect(pagina('otono-2026').split('</script>')).toHaveLength(3)
  // con todo dicho, sin preguntar; con el periodo, solo el aspecto
  expect(await pide('verano 2026 consola')).toContain('Resumen de verano de 2026: 12 horas de Claude en 2 sesiones')
  expect([preguntas.length, pagina('verano-2026').includes('/* consola.css */')]).toEqual([0, true])
  await pide('2026', 'La consola')
  expect([preguntas.length, pagina('2026').includes('/* consola.js */')]).toEqual([1, true])
  // si se cierra la pregunta, o no se entiende, no se hace
  expect(await pide('otoño', null)).toContain('No he hecho el resumen')
  expect(await pide('', 'la semana pasada')).toContain('No he entendido de cuándo')
  expect(await pide('otoño', 'el de rayas')).toContain('No he entendido con qué aspecto')
  expect(await pide('otoño 2024 panel')).toBe('De otoño de 2024 no hay nada guardado. Hay de: otoño de 2026 · 2026 · verano de 2026.')
  expect(m.lee('d-137/agenda-1.json').paso).toBe('')
})

// Las imágenes de encima de la pregunta: una por respuesta y, al pulsarla, el informe entero (resumen-muestra.tsx)
test('El resumen: enseña cómo queda cada aspecto antes de elegir y, al pulsarlo, entero', { timeoutMs: 15000 }, async ($, on) => {
  // lo que hace la persona con cada pregunta abierta: contestarla, o pulsar una imagen; entonces la tarjeta sigue ahí hasta que el mod la retira
  const hace: ((mira: (surface?: string) => Promise<any>) => Promise<string | undefined>)[] = []
  const dicen: string[][] = []
  on('ui.render', { component: 'AskUserQuestion' }, (_: any, e: any, next: any) => {
    dicen.push(e.props.questions[0].options.map((x: any) => x.description ?? ''))
    return next(e)
  })
  let redibuja = 0
  on('ui.invalidate', { event: 'ui.render' }, (_: any, e: any, next: any) => {
    redibuja++
    return next(e)
  })
  let cual = 0
  const monta = (questions: any[], surface = 'desktop'): Promise<any> =>
    $.ui.mount({ plugin: 'd-137', surface, component: 'AskUserQuestion', requestId: `toolu_${++cual}`, props: { tool: 'AskUserQuestion', questions } } as any)
  // (lo que no cuadre ahí dentro se dice al acabar: el mod lo daría por una pregunta cerrada)
  let fallo: unknown
  on('tool.call', { tool: 'AskUserQuestion' }, async (_: any, e: any) => {
    const v = await hace.shift()?.(s => monta(e.questions, s)).catch(x => {
      fallo ??= x
      throw x
    })
    return (v === undefined ? new Promise(() => undefined) : { result: { questions: e.questions, answers: { [e.questions[0].question]: v } }, text: 'ok' }) as any
  })
  // (cada imagen, de mentira, dice de cuál es)
  const foto = (f: string) => [`${f}.webp`, 100, 50]
  let hay: unknown = {
    panel: { carta: foto('panel'), historias: [foto('panel-h1'), foto('panel-h2')], nHistorias: 6, hojas: [foto('panel-a1')], nHojas: 3 }, consola: { carta: foto('consola') },
  }
  const mas = (ruta: string, bytes: boolean) => {
    const f = /\/recursos\/resumen\/(.+)$/.exec(ruta)?.[1]
    if (f === 'muestras/muestras.json') return hay ? JSON.stringify(hay) : undefined
    return !f ? undefined : bytes ? { base64: `es-${f}` } : f === 'pagina.html' ? '<style>/*ESTILO*/</style><script>/*DATOS*/</script><script>/*CODIGO*/</script>' : `/* ${f} */`
  }
  const m = motorDePega(on, { id: 'agenda-1', nombre: 'Agenda', clave: 'local_agenda', mas })
  m.pon('d-137/historico/w.json', trabajo('w', 'Web - Portada', { '2026-10-05': 5, '2026-10-06': 1, '2026-10-07': 2 }))
  await $.session.start({ cwd: CARPETA, surface: 'desktop', isInteractive: true })
  await m.reloj.advance(1500)
  const pide = async (...r: typeof hace) => {
    hace.push(...r)
    dicen.length = 0
    const t = String(((await $.command.run({ command: 'resumen', args: 'otoño' } as any)) as any).text)
    await m.reloj.advance(200)
    if (fallo) throw fallo
    return t
  }
  const ve = async (ui: any) => ({
    imagenes: (await ui.findAll({ type: 'Svg' })).map((x: any) => /es-muestras\/([\w-]+)\.webp/.exec(x.props.source)?.[1]),
    botones: ui.surface === 'terminal' ? [] : (await ui.findAll({ type: 'Button' })).map((x: any) => x.key),
    dice: (await ui.findAll({ type: 'Text' })).map((x: any) => x.text).join(' | '),
  })
  expect(await pide(async mira => {
    const ui = await mira()
    const x = await ve(ui)
    expect([x.imagenes, x.botones]).toEqual([['panel', 'consola'], ['muestra-panel', 'muestra-consola']])
    expect(x.dice).toContain('La consola | Verlo entero')
    expect(x.dice).toContain('Son de muestra, con datos inventados.')
    expect(dicen.at(-1)).toEqual([ASPECTOS.panel.dice, ASPECTOS.consola.dice])
    // en la terminal, solo lo que se dice de cada una; en el móvil, las imágenes sin pulsar
    const terminal = await mira('terminal')
    expect(await terminal.drawn()).toMatchObject({ type: 'engine' })
    expect(dicen.at(-1)?.[0]).toContain('El de por defecto')
    const movil = await ve(await mira('mobile'))
    expect([movil.imagenes, movil.botones]).toEqual([['panel', 'consola'], []])
    // con ella abierta, el panel no se redibuja cada segundo: le cambiaría los botones
    const n = redibuja
    await m.reloj.advance(4000)
    expect(redibuja).toBe(n)
    void ui.press({ key: 'muestra-panel' })
    return undefined
  }, async mira => {
    const ui = await mira()
    const x = await ve(ui)
    expect([x.imagenes, x.botones]).toEqual([['panel-h1', 'panel-h2', 'panel-a1'], ['muestra-volver', 'muestra-volver-abajo']])
    expect(x.dice).toContain('El panel | 6 historias y 3 hojas A4')
    expect(dicen.at(-1)).toEqual(['', ''])
    void ui.press({ key: 'muestra-volver' })
    return undefined
  }, async mira => {
    expect((await ve(await mira())).imagenes).toEqual(['panel', 'consola'])
    return 'La consola'
  })).toContain('8 horas de Claude en 1 sesión')
  expect([hace.length, m.fs.get(`${CASA}/d-137/resumen-otono-2026.html`)?.text.includes('/* consola.js */')]).toEqual([0, true])
  const n = redibuja
  await m.reloj.advance(3000)
  expect(redibuja).toBeGreaterThan(n)
  // las preguntas de Claude, como están
  const suya = await monta([{ question: '¿Sigo?', header: 'Seguir', multiSelect: false, options: [{ label: 'Sí', description: 'a' }, { label: 'No', description: 'b' }] }])
  expect(await suya.drawn()).toMatchObject({ type: 'engine' })
  // y si faltan las imágenes, pregunta igual
  hay = null
  expect(await pide(async mira => {
    expect((await ve(await mira())).imagenes).toEqual([])
    return 'El panel'
  })).toContain('8 horas de Claude')
})
