export type Estado = 'trabajando' | 'terminado' | 'esperando'
// Los pasos del turno: cada herramienta, y los hitos que Claude dice con la herramienta «progreso» (los de la cascada)
export type Paso = { id: string; texto: string; desde: number; hasta?: number; fallo?: boolean; hito?: boolean }
// Una decisión para la persona; el contexto, una o dos frases para decidir sin ir a la sesión
export type Decision = { titulo: string; opciones: string[]; recomendada: number; contexto?: string }
export type Archivo = { ruta: string; desde: number }
// A quién espera una sesión bloqueada: su personaje (de) y, desde el 5-nov, su id (deId), porque dos sesiones pueden
// tener el mismo personaje
export type Espera = { ruta: string; de: string; deId?: string; desde?: number }
// Lo que una sesión tiene en segundo plano: una orden (un render, un servidor) o un agente; con su última línea de
// salida mientras corre, y cuándo y cómo acabó
export type Tarea = {
  id: string
  que: string
  tipo: 'orden' | 'agente'
  desde: number
  salida?: string
  linea?: string
  fin?: number
  estado?: string
  orden?: string
}
// Lo que deja cada turno: los archivos que crea o que envía, y cuándo
// creado: lo escribió Claude; enviado: te lo mandó al chat; chat: te lo dio en el chat para abrir con «Run»
// fuera: si quedó fuera de su sitio, y por qué (desde el 28-nov; D-137 no lo comprueba solo: queda para quien lo añada)
export type Entrega = { ruta: string; tipo: 'creado' | 'enviado' | 'chat'; cuando?: number; fuera?: string }
// Lo entregado de una sesión, guardado por su clave (d-137/entregado/<clave>.json; desde el 28-nov)
export type Entregado = { clave: string; lista: Entrega[] }
// La carpeta de la sesión: la raíz del repo (o la carpeta, si no hay git), su rama y cuántos cambios sin commit tiene
// principal: la raíz del worktree principal, la misma para todos los worktrees del repo (sale de la carpeta .git que
// comparten), para saber que dos sesiones trabajan en el mismo repo aunque cada una esté en su worktree (29-oct)
export type Repo = { raiz: string; carpeta: string; rama?: string; sinCommit?: number; principal?: string }
// El cierre que dejó una sesión, como lo enseñan los paneles (desde la 1.7.0): sin mirar todavía, bien o con fallos; cuándo lo
// dejó y cuándo lo miró Doc, cuántos archivos y commits nombra, y lo que no cuadra
export type Cierre = { estado: 'dejado' | 'bien' | 'mal'; dejado: number; cuando: number; archivos: number; commits: number; fallos: string[] }
// Lo que hizo una sesión, para contrastarlo con lo que dice su cierre (rastro.ts): los archivos que cambió, con una herramienta,
// con una orden o, en su repo, sin que se sepa con qué; lo que quitó; sus commits; lo que preguntó y no se contestó con su
// código, con lo que se escribió después; lo que sigue en marcha, y los pasos de su plan que no acabó
export type Rastro = {
  cwd: string
  tocados: { ruta: string; cuando: number; con: 'herramienta' | 'orden' | 'repo' }[]
  // (`deGit`, si estaba en el repo: entonces no lo había creado ella)
  quitados: { ruta: string; orden: string; deGit?: boolean }[]
  commits: { repo: string; hash: string; titulo: string }[]
  preguntas: { titulo: string; despues: string[] }[]
  marcha: { que: string; orden?: string; desde: number }[]
  pasos: string[]
}
// El cierre de una sesión, guardado por su clave (d-137/cierres/<clave>.json): lo escribe solo ella. Al acabar el turno en que lo
// dejó le pone su rastro y está `listo`; `viejo`, si después ha seguido trabajando: ese ya no vale
export type CierreGuardado = {
  clave: string; id: string; tag: string; nombre: string; rotulo: string; dejado: number; cwd: string; resumen: string
  rastro: Rastro | null
  listo?: boolean
  viejo?: boolean
}
// Lo que ha visto Doc en un cierre (d-137/cierres/doc/<clave>.json): lo escribe solo la sesión maestra. `de`, cuál (su
// `dejado`); `aclarados`, los fallos que quitó, con su porqué; `puestos`, los que añadió; `mira`, lo que el código no puede
// decidir; `dicho`, si ya se le ha pasado a Claude
export type Veredicto = {
  clave: string; de: number; cuando: number; archivos: number; commits: number; fallos: string[]
  aclarados: { fallo: string; por: string }[]
  puestos: string[]
  mira: string[]
  dicho?: boolean
}
// Lo que la sesión sabe de la cuota por su última respuesta: el % de la semana y de las 5 horas, y cuándo se renuevan
export type Lectura = { semana?: number; horas?: number; renuevaSemana?: string; renuevaHoras?: string; cuando: number }
// La ficha que cada sesión deja en la carpeta compartida (un .json por sesión): con ella, cada panel sabe qué hacen las
// demás, quién te espera, quién está tocando qué archivo y qué tiene en marcha
export type Ficha = {
  id: string
  tag: string
  // el nombre de la sesión en la app, y el rótulo: lo de delante del guion o lo que se puso con /rotulo (propio)
  nombre: string
  rotulo: string
  propio?: boolean
  desde: number
  latido: number
  estado: 'trabajando' | 'esperando'
  // cuándo empezó el turno, si trabaja, o cuándo acabó
  turno: number
  paso: string
  // los títulos de las decisiones que le tocan a la persona, y las decisiones enteras para Decisión
  toca: string[]
  decisiones?: Decision[]
  archivos: Archivo[]
  espera: Espera | null
  // lo que tiene en segundo plano (vivo y acabado), lo que gastó su última tarea (en % de la semana) y los archivos que
  // ha tocado en toda la sesión, para el freno de git
  marcha?: Tarea[]
  acabadas?: Tarea[]
  gasto?: number | null
  tocados?: string[]
  cerrada?: boolean
  // desde la versión 2 del panel
  v?: number
  repo?: Repo
  enlace?: string
  pasosN?: [number, number]
  hecho?: string
  // lo que lleva costado la sesión, en dólares a precio de la API (el /cost de Claude Code)
  usd?: number
  lectura?: Lectura
  // el % del contexto que lleva la sesión (el que enseña la app en «Context»)
  contexto?: number
  // su mod entiende la recarga que manda «Mods» desde otra sesión (desde el 28-oct); 2, también la de la barra, que es otro mod: a una que no
  // la entienda le llegaría a Claude como un mensaje
  recarga?: boolean | 2
  // su mod guarda lo suyo en el histórico y entiende que otra sesión le pida parar algo (desde el 1-nov)
  parar?: boolean
  // la cuenta de Claude con la que corre (fichas.ts, cuentaDe; desde el 17-dic): la cuota de cada una va aparte
  cuenta?: string
  // cuándo se llamó a Doc en ella por última vez (desde la 1.7.0): de las abiertas, la última es la sesión maestra, y se ve con
  // la cara de Doc (fichas.ts, comoDoc); `suyo`, el personaje que tiene debajo, solo en los paneles: en el disco, `tag` es ese
  doc?: number
  suyo?: string
  // el cierre que ha dejado, y lo que ha visto Doc en él
  cierre?: Cierre
}
export type Ventana = { pct: number; renueva?: string; resetsAt?: string }
export type Cuota = { semana?: Ventana; horas?: Ventana }
export type Hecho = { t: number; texto: string }
// Lo de un día de una sesión: los dólares y lo que hizo y, desde el 28-oct, también hora a hora (usdH, 24 cifras) y sus
// tokens (tok, y tokH hora a hora), para cortar la semana a la hora en que se renueva
export type DiaRegistro = { usd: number; hechos: Hecho[]; usdH?: number[]; tok?: number; tokH?: number[] }
// Lo hecho de una sesión, sin caducar (d-137/hecho/<id>.json; desde el 1-dic, para «Lo hecho» de Cuota por mes y por
// año: el registro solo recuerda nueve días), con su personaje y su rótulo, para enseñarlo aunque ya no esté abierta
export type HechosSesion = { id: string; tag: string; rotulo: string; nombre?: string; hechos: Hecho[] }
// Lo de toda la sesión para el bloque de 3 × 3 de Marty (desde el 28-oct), también de las sesiones de las que sigue:
// cuándo empezó, el rato que ha trabajado y el más largo (en ms), los tokens del rato que más gastó, lo que pesa en
// dólares ese rato y toda la sesión (para repartir su coste), sus tokens y los archivos que ha tocado
export type ResumenSesion = {
  inicio: number
  activa: number
  maxT: number
  maxTok: number
  maxPeso: number
  peso: number
  tok: number
  archivos: number
  // y lo de sus subagentes, para el bloque de Trabajador: cuántos, lo que tardaron en total y el que más, sus tokens y lo
  // que pesan en dólares (en total y el que más), y los que acabaron mal
  agentes?: { n: number; tiempo: number; maxT: number; tok: number; maxTok: number; peso: number; maxPeso: number; fallidos: number }
  // y las preguntas que te ha hecho, para el bloque de Decisión: cuándo llegó cada una y, de las que contestaste, cuántas
  // con la recomendada, cuántas con lo tuyo («Otra») y cuántas desde el panel
  preguntas?: { cuando: number[]; contestadas: number; rec: number; otra: number; panel: number }
}
// El registro de cada sesión (d-137/registro/<id>.json): lo que gastó y lo que hizo cada día, aunque ya esté
// cerrada; y lo de toda la sesión: los dólares ya apuntados (visto: lo que llevaba costado la sesión la última vez; alto:
// hasta dónde había llegado, si ha bajado), sus tokens (tok) y lo del bloque de Marty (sesion)
export type Registro = {
  id: string
  tag: string
  rotulo: string
  nombre: string
  dias: Record<string, DiaRegistro>
  visto?: number
  alto?: number
  tok?: number
  sesion?: ResumenSesion
}
// Lo de un día de una sesión en el histórico: lo que costó (en dólares) y lo que pesa, sus tokens, lo que trabajó (en
// ms), su rato más largo, el de más tokens y el que más pesa, y los archivos que tocó por primera vez
export type DiaHistorico = {
  usd: number; peso: number; tok: number; activa: number; maxT: number; maxTok: number; maxPeso: number; archivos: number
}
// El histórico de una sesión (d-137/historico/<id>.json; desde el 1-nov): lo de cada día, sin caducar y aunque la
// sesión se borre; cuándo empezó y la última vez que se la vio, y hasta dónde se leyó su transcripción (leido, su fecha).
// `sigue`, las sesiones de las que sigue: lo suyo ya va aquí, y no cuentan aparte
export type Historico = {
  id: string
  nombre: string
  inicio: number
  fin: number
  dias: Record<string, DiaHistorico>
  leido?: number
  sigue?: string[]
}
// Lo sumado de varias sesiones: todo el tiempo abiertas y el trabajado (ms), su coste, sus tokens y sus archivos, con el
// rato más largo, el de más tokens y el que más costó; `estimado`, si algún coste sale de lo que pesa (historico.ts)
export type Cuenta = {
  abierta: number; activa: number; maxT: number; usd: number; maxUsd: number; tok: number; maxTok: number; archivos: number
  estimado: boolean
}
// Lo de todas las sesiones que ha habido, para la ficha de Doc: cuántas son y desde cuándo
export type TotalesHistorico = Cuenta & { n: number; desde: number }
// La cuota de una cuenta (d-137/cuota/<cuenta>.json; hasta el 17-dic, la de todas juntas, en d-137/cuota.json), que
// escribe una sola sesión: el % de la semana al empezar y al acabar cada día, y lo gastado en cada hora (sin límite desde el 1-dic, para el histórico; del 28-nov al 1-dic, 400 días); y
// los días apartados, con datos falsos, que no cuentan
// (`fuera`: el 11 y el 12-nov, cuando se mezclaron lecturas de dos semanas). Y, con más de una cuenta, las horas en que se
// usaba otra (`otra`: por día, 24 cifras, 1 si era otra): no se guardan, salen de d-137/cuota/cuentas.json al leerla
export type OtraCuenta = { nombre: string; pct: number; resetsAt?: string }
export type CuotaGlobal = {
  ultimo?: { pct: number; cuando: number; resetsAt?: string }
  dias: Record<string, { ini: number; fin: number; antes?: number }>
  horas: Record<string, number[]>
  fuera?: string[]
  otra?: Record<string, string>
}
// Desde cuándo se usa cada cuenta (d-137/cuota/cuentas.json; 17-dic): uno por cambio, en orden
export type Tramo = { desde: number; cuenta: string }
// El personaje de una sesión (d-137/personajes/<clave>.json; desde el 5-nov): la clave es el código de su enlace en la
// app (local_…) o, fuera de ella, su id; desde cuándo lo tiene, los ids con que se ha abierto, si se eligió con el
// selector (cuándo) y el nombre de la sesión
export type Asignado = { clave: string; tag: string; desde: number; ids: string[]; elegido?: number; nombre?: string }
// Cuántas sesiones de las que existen tienen cada personaje, para el selector, y cuándo se contó
export type Reparto = { cuentas: Record<string, number>; cuando: number }
export type Pestana = 'marty' | 'doc' | 'pajaro' | 'genio' | 'portales'
// Lo que se mandó a una sesión desde Decisión, para enseñarlo atenuado
export type Mandada = { texto: string; cuando: number; decisiones: Decision[]; elegidas: string[]; turno: number }

declare module 'claude-code' {
  interface PluginState {
    'd-137': {
      ficha: Ficha | null
      otras: Ficha[]
      estado: Estado
      pasos: Paso[]
      plan: string[]
      toca: Decision[]
      hecho: string
      inicio: number
      fin: number
      aviso: string
      cuota: Cuota
      marcha: Tarea[]
      entregas: Entrega[]
      // la clave de cada sesión (la de su enlace en la app) por cada id con que se ha abierto, para juntar sus filas en
      // «Por sesión» (28-nov)
      claves: Record<string, string>
      registros: Registro[]
      global: CuotaGlobal
      historico: TotalesHistorico | null
      // lo mismo, de esta semana de la cuota (desde que se renovó) y de todo
      historicoSemana: TotalesHistorico | null
      historicoTodo: TotalesHistorico | null
      // lo hecho de cada sesión, sin caducar (d-137/hecho; 1-dic)
      hechosGuardados: HechosSesion[]
      reparto: Reparto | null
      pestana: Pestana
      abiertos: Record<string, boolean>
      repoSel: string | null
      elegida: string | null
      filtro: string
      tocaSel: string | null
      tocaPaso: number
      elecciones: Record<string, number>
      mandadas: Record<string, Mandada>
      vistos: string[]
      marchaVista: string
      marchaTipo: string
      cuandoModo: string
      diaModo: string
      // la unidad de «Por sesión» en Cuota: % (de la semana), tok (millones de tokens) o usd
      unidad: string
      // el periodo de la ficha de Doc: semana (de la cuota), mes o todo
      periodo: string
      // el de «Lo hecho» de Cuota (28-nov)
      diaPeriodo: string
      // la casilla pulsada de «Cuándo lo usas»: su fila y su hora (28-nov)
      horaSel: { fila: string; hora: number } | null
      // el de «Entregado» (28-nov)
      entregadoPeriodo: string
      // desde qué entrega se ve la lista desplegada de «Entregado», que tiene su propio scroll (28-nov)
      entregadoDesde: number
      // de qué es la media de «La semana, día a día»: mes, trimestre o ano (28-nov)
      semanaMedia: string
      // si se ven las cifras de esa media, con el ojo de sus botones; por defecto, no (1-dic)
      semanaCifras: boolean
      // cuál de sus vistas se ve: vertical, horizontal, tramos o linea (17-dic)
      semanaVista: string
      // la barra de arriba de Cuota: hoy, pasada u otra; vacía, hoy (17-dic; hasta la 1.7.2 se llamaba barraPortales, y vacía era la otra cuenta)
      barraArriba: string
      // la otra cuenta de Claude de este PC, si hay más de una (17-dic)
      otraCuenta: OtraCuenta | null
      confirma: string
    }
  }
}
