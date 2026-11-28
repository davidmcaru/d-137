// Las cuentas de la cuota, sin dibujar nada. Claude Code solo da el % de la semana y de las 5 horas de la cuenta entera;
// lo de cada sesión sale de lo que cuesta cada una (el coste en dólares que lleva su motor): el % de un día, repartido
// según lo que costó cada sesión ese día. Con varias sesiones a la vez, restar el % de antes y el de después contaría lo
// de todas en cada una
import type { CuotaGlobal, Cuota, Ficha, Lectura, Registro } from '../types'
import { diaDe } from './fichas'

const DIA = 86400000
const SEMANA = 7 * DIA

// Lo gastado un día, en % de la semana: lo del final menos lo del principio, más lo de antes de una renovación
export function usoDia(g: CuotaGlobal, dia: string): number | null {
  const d = g.dias[dia]
  // un día apartado, con datos falsos (el 11 y el 12-nov), no se sabe
  if (!d || (g.fuera ?? []).includes(dia)) return null
  return Math.max(0, d.fin - d.ini) + (d.antes ?? 0)
}

// Cuántos puntos de la semana vale un dólar, con lo de los últimos siete días que tienen las dos cosas (el % del día y
// lo que costaron las sesiones); con muy poco gasto todavía, nada
export function puntosPorDolar(g: CuotaGlobal, registros: Registro[], ahora: number): number | null {
  let pct = 0
  let usd = 0
  for (let i = 0; i < 7; i += 1) {
    const dia = diaDe(ahora - i * DIA)
    const p = usoDia(g, dia)
    const u = registros.reduce((s, r) => s + (r.dias[dia]?.usd ?? 0), 0)
    if (p === null || u <= 0) continue
    pct += p
    usd += u
  }
  return usd >= 0.5 && pct > 0 ? pct / usd : null
}

const fechaDe = (iso?: string) => {
  const t = iso ? Date.parse(iso) : NaN
  return Number.isNaN(t) ? null : t
}
// Dos lecturas son de la misma ventana si se renuevan a la misma hora (con dos horas de margen)
export const mismaVentana = (a?: string, b?: string) => {
  const x = fechaDe(a)
  const y = fechaDe(b)
  return x !== null && y !== null && Math.abs(x - y) < 2 * 3600000
}

// La semana de la cuota: cuándo empezó y cuándo se renueva. Sale de la renovación que dijo Claude Code, en la última
// respuesta de esta sesión o en la de todas, llevada a esta semana de siete en siete días (se renueva siempre a la misma
// hora); si nunca la ha dicho, los lunes a las 0:00
export function ventanaSemana(cuota: Cuota, g: CuotaGlobal, ahora: number): { inicio: number; fin: number } {
  const conocida = fechaDe(cuota.semana?.resetsAt) ?? fechaDe(g.ultimo?.resetsAt)
  if (conocida !== null) {
    const fin = conocida > ahora ? conocida : conocida + (Math.floor((ahora - conocida) / SEMANA) + 1) * SEMANA
    return { inicio: fin - SEMANA, fin }
  }
  const ini = new Date(ahora)
  ini.setHours(0, 0, 0, 0)
  ini.setDate(ini.getDate() - ((ini.getDay() + 6) % 7))
  const fin = new Date(ini)
  fin.setDate(fin.getDate() + 7)
  return { inicio: ini.getTime(), fin: fin.getTime() }
}
// El % de la semana de una lectura, si es de la semana de ahora: una que se renovaba antes de ahora ya no vale (tras
// renovarse, la sesión que aún no ha vuelto a preguntar seguía diciendo el 94 % de la semana pasada)
export const deEstaSemana = (v: { pct: number; resetsAt?: string } | undefined, fin: number) =>
  v && (!v.resetsAt || mismaVentana(v.resetsAt, new Date(fin).toISOString())) ? v.pct : undefined

// Lo gastado por una sesión desde un momento, en dólares o en tokens: los días enteros de después y, del día de ese
// momento, sus horas desde la suya (desde las 0:00, el día entero). Un día sin horas, de antes del 28-oct, no cuenta
// cuando es el del corte: no se sabe qué fue antes y qué después
export function gastadoDesde(r: Registro, que: 'usd' | 'tok', desde: number): number {
  const dia0 = diaDe(desde)
  const h0 = new Date(desde).getHours()
  let s = 0
  for (const [dia, x] of Object.entries(r.dias)) {
    if (dia < dia0) continue
    if (dia > dia0 || h0 === 0) s += que === 'usd' ? x.usd : x.tok ?? 0
    else s += (que === 'usd' ? x.usdH : x.tokH)?.slice(h0).reduce((a, b) => a + (b ?? 0), 0) ?? 0
  }
  return s
}

// La lectura más nueva de todas las sesiones: la ventana que se renueva más tarde y, en ella, el % más alto (el uso
// solo crece dentro de una ventana)
export function mejorLectura(lecturas: Lectura[]): { semana?: number; renueva?: string; horas?: number } {
  let semana: number | undefined
  let renueva: string | undefined
  let horas: number | undefined
  let renuevaH: string | undefined
  for (const l of lecturas) {
    if (typeof l.semana === 'number') {
      const t = fechaDe(l.renuevaSemana) ?? 0
      const ya = fechaDe(renueva) ?? 0
      if (semana === undefined || t > ya + 2 * 3600000) {
        semana = l.semana
        renueva = l.renuevaSemana
      } else if (Math.abs(t - ya) <= 2 * 3600000) semana = Math.max(semana, l.semana)
    }
    if (typeof l.horas === 'number') {
      const t = fechaDe(l.renuevaHoras) ?? 0
      const ya = fechaDe(renuevaH) ?? 0
      if (horas === undefined || t > ya + 1800000) {
        horas = l.horas
        renuevaH = l.renuevaHoras
      } else if (Math.abs(t - ya) <= 1800000) horas = Math.max(horas, l.horas)
    }
  }
  return { semana, renueva, horas }
}

// La sesión que lleva la cuota de todas: la que llegó antes de las que van con este panel
export const llevaLaCuota = (yo: Ficha, todas: Ficha[]) =>
  todas.filter(f => f.v === 2).every(f => f.id === yo.id || f.desde > yo.desde || (f.desde === yo.desde && f.id > yo.id))

// Si la ventana de una lectura es la que sigue a la de antes: se renueva una semana (o varias) más tarde, con un día de
// margen. Otra ventana que no lo es (seis horas antes o después: la de otra cuenta, o la misma semana con otra hora) no es
// una semana nueva (28-nov: con lecturas de dos ventanas, cada cambio de una a otra se apuntaba como si se hubiera
// gastado todo de golpe, casi la mitad de la semana en una hora, y salían casillas blancas en «Cuándo lo usas»)
export function siguienteVentana(antes?: string, nueva?: string): boolean {
  const a = fechaDe(antes)
  const n = fechaDe(nueva)
  if (a === null || n === null) return !antes && !!nueva
  const k = Math.round((n - a) / SEMANA)
  return k >= 1 && Math.abs(n - a - k * SEMANA) < DIA
}
// Apunta la lectura nueva en la cuota de todas: el día y lo gastado en cada hora
export function apunta(g: CuotaGlobal, pct: number, renueva: string | undefined, ahora: number): CuotaGlobal {
  const hoy = diaDe(ahora)
  const hora = new Date(ahora).getHours()
  const dias = { ...g.dias }
  const horas = { ...g.horas }
  const u = g.ultimo
  if (!u) {
    dias[hoy] = { ini: pct, fin: pct }
    return { dias, horas, ultimo: { pct, cuando: ahora, resetsAt: renueva }, ...(g.fuera ? { fuera: g.fuera } : {}) }
  }
  // Lecturas que no valen (la revisión del 28-nov: tras volver a una vieja, la vuelta a la nueva se contaba como una
  // renovación, con todo su % de golpe): la de una ventana que ya acabó (la de una sesión que no ha hablado desde que se
  // renovó) y la de una ventana más vieja que la de la última, mientras esa siga llegando (otra cuenta, o una sesión que
  // aún no ha visto la renovación). Si la nueva deja de llegar seis horas, se sigue con la que llega
  const fin = fechaDe(renueva)
  const finU = fechaDe(u.resetsAt)
  if (fin !== null && fin <= ahora) return g
  if (fin !== null && finU !== null && fin < finU - 2 * 3600000 && ahora - u.cuando < 6 * 3600000) return g
  const misma = mismaVentana(u.resetsAt, renueva) || (!u.resetsAt && !renueva)
  if (misma && pct < u.pct) return g
  const dia = dias[hoy] ?? { ini: misma ? u.pct : 0, fin: misma ? u.pct : 0 }
  // otra ventana que no es la siguiente: se sigue con ella desde aquí, sin apuntar nada; lo del día hasta ahora queda aparte
  if (!misma && !siguienteVentana(u.resetsAt, renueva)) {
    dias[hoy] = { ini: pct, fin: pct, antes: (dia.antes ?? 0) + Math.max(0, dia.fin - dia.ini) }
    return { dias, horas, ultimo: { pct, cuando: ahora, resetsAt: renueva }, ...(g.fuera ? { fuera: g.fuera } : {}) }
  }
  let delta = 0
  if (misma) {
    delta = pct - u.pct
    dias[hoy] = { ...dia, fin: pct }
  } else {
    // la ventana se renovó: lo de antes queda aparte y se cuenta desde cero
    delta = pct
    dias[hoy] = { ini: 0, fin: pct, antes: (dia.antes ?? 0) + Math.max(0, dia.fin - dia.ini) }
  }
  if (delta > 0) {
    const fila = (horas[hoy] ?? Array.from({ length: 24 }, () => 0)).slice()
    fila[hora] = Math.round(((fila[hora] ?? 0) + delta) * 10) / 10
    horas[hoy] = fila
  }
  return { dias, horas, ultimo: { pct, cuando: ahora, resetsAt: renueva }, ...(g.fuera ? { fuera: g.fuera } : {}) }
}

// La semana día a día, de lunes a domingo (26-oct: «la semana siempre empieza en lunes»): lo gastado en cada
// día, la media de ese día de la semana en las cuatro anteriores y, en los que faltan, lo que tocaría para acabar cerca
// del 100 %, lo que queda entre los días que quedan. `renueva`, el día en que empieza una ventana (la raya de «se
// renueva»). Desde el 28-nov, los siete días son los de la semana de la cuota, puestos de lunes a domingo: si se renueva
// el miércoles, el lunes y el martes son los que aún quedan, con lo que tocaría («no se pone lo que debería gastar
// lunes y martes para acabar el miércoles al 100 %»); hasta entonces eran los de esta semana, de la ventana de antes
export type DiaSemana = { dia: string; nombre: string; valor: number | null; media: number | null; toca: number | null; hoy: boolean; renueva: boolean }
const NOMBRES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
// La media de cada día, la de ese día de la semana en las `semanas` de antes: 4 (el mes), 13 (el trimestre) o 52 (el año),
// con sus tres botones (28-nov: «3 botones con opciones mes, trimestre y año»). Como en «Cuándo lo usas», los días
// sin nada desde el primero apuntado cuentan como cero, y los apartados (`fuera`) no cuentan
export function semanaDiaADia(g: CuotaGlobal, cuota: Cuota, ahora: number, semanas = 4): DiaSemana[] {
  const fin = fechaDe(cuota.semana?.resetsAt) ?? ahora + DIA
  const hoy = diaDe(ahora)
  const usado = cuota.semana?.pct ?? 0
  const ventana: string[] = []
  for (let i = 0; i < 7; i += 1) ventana.push(diaDe(fin - SEMANA + 3600000 + i * DIA))
  const quedan = ventana.filter(d => d > hoy).length
  const toca = quedan > 0 ? Math.max(0, 100 - usado) / quedan : null
  const cambios = new Set([diaDe(fin - SEMANA), diaDe(fin)])
  const deLunes = (d: string) => (new Date(`${d}T12:00:00`).getDay() + 6) % 7
  const dias = [...ventana].sort((a, b) => deLunes(a) - deLunes(b))
  const primero = Object.keys(g.dias).sort()[0] ?? hoy
  return dias.map(d => {
    const fecha = new Date(`${d}T12:00:00`)
    const previos: number[] = []
    for (let k = 1; k <= semanas; k += 1) {
      const dk = diaDe(fecha.getTime() - k * SEMANA)
      if (dk < primero || (g.fuera ?? []).includes(dk)) continue
      previos.push(usoDia(g, dk) ?? 0)
    }
    return {
      dia: d,
      nombre: NOMBRES[fecha.getDay()] ?? '',
      valor: d <= hoy ? usoDia(g, d) : null,
      media: previos.length ? previos.reduce((s, v) => s + v, 0) / previos.length : null,
      toca: d <= hoy ? null : toca,
      hoy: d === hoy,
      renueva: cambios.has(d),
    }
  })
}

// Si vas por delante o por detrás de lo que tocaría a estas alturas de la semana (en línea recta hasta el 100 %)
export function ritmo(cuota: Cuota, ahora: number): number | null {
  const fin = fechaDe(cuota.semana?.resetsAt)
  if (fin === null || typeof cuota.semana?.pct !== 'number') return null
  const pasado = Math.min(1, Math.max(0, (ahora - (fin - SEMANA)) / SEMANA))
  return pasado * 100 - cuota.semana.pct
}

// Lo de cada sesión en la semana y hoy, en dólares y en tokens (el % sale al dibujar, con lo que vale cada dólar). Solo
// las que han gastado algo desde que se renovó la semana: las demás desaparecen, y vuelven en cuanto se usan
// (28-oct). Lo de hoy, desde que empezó la semana si se renovó hoy. Cada sesión apunta lo suyo a medida que gasta, así
// que lo de la tarea en curso ya va dentro
// Desde el 28-nov (la misma sesión salía dos veces), una fila por sesión de la app: los registros de los ids con que se ha
// abierto (la app la reabre con otro id, y /clear sigue con otro), juntos por su clave (`claves`, de los personajes). Dos
// sesiones distintas con el mismo rótulo (una ya borrada y otra nueva)
// salen con él, sin más («solo el código de nombre»): la cerrada, en gris (`viva`)
export type PorSesion = {
  id: string; tag: string; rotulo: string; nombre: string; viva: boolean
  usdHoy: number; usdSemana: number; tokHoy: number; tokSemana: number
}
const ultimoDia = (r: Registro) => Object.keys(r.dias).sort().pop() ?? ''
export function porSesion(registros: Registro[], fichas: Ficha[], inicio: number, ahora: number,
  claves: Record<string, string> = {}): PorSesion[] {
  const cero = new Date(ahora)
  cero.setHours(0, 0, 0, 0)
  const hoy = Math.max(inicio, cero.getTime())
  const vivas = new Map(fichas.map(f => [f.id, f]))
  const grupos = new Map<string, Registro[]>()
  for (const r of registros) {
    const k = claves[r.id] ?? r.id
    grupos.set(k, [...(grupos.get(k) ?? []), r])
  }
  const filas = [...grupos.values()].map(rs => {
    // lo de la más nueva: la abierta, si la hay, o la de los últimos días
    const viva = rs.map(r => vivas.get(r.id)).find((f): f is Ficha => !!f)
    const r = [...rs].sort((a, b) => ultimoDia(b).localeCompare(ultimoDia(a)))[0] as Registro
    const suma = (que: 'usd' | 'tok', desde: number) => rs.reduce((s, x) => s + gastadoDesde(x, que, desde), 0)
    return {
      id: viva?.id ?? r.id, tag: viva?.tag ?? r.tag, rotulo: viva?.rotulo ?? r.rotulo, nombre: viva?.nombre ?? r.nombre ?? '', viva: !!viva,
      usdHoy: suma('usd', hoy), usdSemana: suma('usd', inicio), tokHoy: suma('tok', hoy), tokSemana: suma('tok', inicio),
    }
  }).filter(x => x.usdSemana > 0 || x.tokSemana > 0)
  return filas.sort((a, b) => b.usdHoy - a.usdHoy || b.usdSemana - a.usdSemana)
}

// Cuándo lo usas: lo gastado en cada hora, una cifra por celda, sin partirlas en dos (28-oct: «los medios
// bloques al final no me sirven de nada»). Con «Esta semana», plegado, la media de los días entre semana y la del finde
// de esta semana (de lunes a hoy) y, desplegado, lo de cada día; con «Media», la de los días de las cuatro semanas de
// antes, entre semana y en finde o, desplegado, la de cada día de la semana. Hoy, en los dos, lo de hoy, que no es una
// media. Sin datos (un día que aún no ha llegado), null
// (`id`: la fila, para su casilla pulsada: entre, finde y hoy, plegado; lun… dom, desplegado)
export type FilaHoras = { id: string; nombre: string; valores: number[] | null; fuerte?: boolean }
const finde = (d: Date) => d.getDay() === 0 || d.getDay() === 6
const ceros = () => Array.from({ length: 24 }, () => 0)
// La media de cada hora entre los días con datos; de hoy, solo las horas que ya han pasado: las que faltan aún no han
// llegado, y contarlas como cero bajaría la media de la tarde a mitad del día
// Los días sin nada apuntado, desde el primero que lo tiene, cuentan como cero: ese día no se usó desde este PC (28-nov:
// la media salía más alta de lo que era, porque solo contaba los días con algo)
// Y los apartados (`fuera`: días con datos falsos), no cuentan
function mediaDe(g: CuotaGlobal, dias: string[], ahora: number): number[] {
  const hoy = diaDe(ahora)
  const hora = new Date(ahora).getHours()
  const primero = Object.keys(g.horas).sort()[0] ?? hoy
  const validos = dias.filter(d => d >= primero && !(g.fuera ?? []).includes(d))
  return ceros().map((_, h) => {
    const filas = validos.filter(d => !(d === hoy && h > hora)).map(d => g.horas[d])
    return filas.length ? filas.reduce((s, f) => s + (f?.[h] ?? 0), 0) / filas.length : 0
  })
}
// Los tres modos (28-nov: «que sea "año, mes y semana", así se entiende que una es del último año, otra del último
// mes y otra de la última semana»; antes, «Media» y «Esta semana»): el año, la media de las 52 semanas de antes de hoy; el
// mes, la de las 4 de antes; la semana, lo de esta semana, de lunes a hoy. Hoy, con «Semana», lo de hoy; con «Año» y «Mes»,
// la media de ese día de la semana, como los demás (28-nov: «año y mes no cambian en el día actual… tendría más
// sentido que sí»). La fila de los días entre semana, «Semana» (28-nov)
export type ModoHoras = 'ano' | 'mes' | 'semana'
export function horasDe(g: CuotaGlobal, ahora: number, abierto: boolean, modo: ModoHoras): FilaHoras[] {
  const hoy = diaDe(ahora)
  const deHoy = g.horas[hoy] ?? ceros()
  if (!abierto) {
    const fila = (id: string, nombre: string) => {
      const d = diasDeFila(id, ahora)[modo]
      return { id, nombre, valores: d.length ? mediaDe(g, d, ahora) : null }
    }
    return [fila('entre', 'Semana'), fila('finde', 'Finde'),
      modo === 'semana' ? { id: 'hoy', nombre: 'Hoy', valores: deHoy, fuerte: true } : { ...fila('hoy', 'Hoy'), fuerte: true }]
  }
  return diasDeFila('semana', ahora).semana.map((_, i) => {
    const id = NOMBRES[(i + 1) % 7] as string
    const d = diasDeFila(id, ahora)
    const dia = diaDe(lunesDe(ahora) + i * DIA)
    const valores = modo !== 'semana' ? mediaDe(g, d[modo], ahora) : dia === hoy ? deHoy : dia < hoy ? g.horas[dia] ?? ceros() : null
    return { id, nombre: id, valores, fuerte: dia === hoy }
  })
}
// El lunes de esta semana, a mediodía (para contar días sin líos con el cambio de hora)
const lunesDe = (ahora: number) => {
  const m = new Date(`${diaDe(ahora)}T12:00:00`)
  return m.getTime() - ((m.getDay() + 6) % 7) * DIA
}
// Los días de una fila en cada modo: los de esta semana (de lunes a hoy), los de las 4 semanas de antes de hoy y los de las
// 52 de antes. Las filas: entre (los días entre semana), finde, hoy y cada día de la semana (lun… dom); «semana», los siete
// de esta semana
export function diasDeFila(id: string, ahora: number): Record<ModoHoras, string[]> {
  const hoy = diaDe(ahora)
  const lunes = lunesDe(ahora)
  const semana = Array.from({ length: 7 }, (_, i) => new Date(lunes + i * DIA))
  // desde el mediodía de hoy, como el lunes: contando desde ahora, junto a la medianoche de un cambio de hora se saltaba un
  // día y se repetía otro (la revisión del 28-nov)
  const mediodia = new Date(`${hoy}T12:00:00`).getTime()
  const atras = (n: number) => Array.from({ length: n }, (_, i) => new Date(mediodia - (i + 1) * DIA))
  if (id === 'semana') return { semana: semana.map(d => diaDe(d.getTime())), mes: [], ano: [] }
  const vale = (d: Date) => (id === 'entre' ? !finde(d) : id === 'finde' ? finde(d)
    : id === 'hoy' ? d.getDay() === new Date(ahora).getDay() : NOMBRES[d.getDay()] === id)
  return {
    semana: id === 'hoy' ? [hoy] : semana.filter(d => vale(d) && diaDe(d.getTime()) <= hoy).map(d => diaDe(d.getTime())),
    mes: atras(28).filter(vale).map(d => diaDe(d.getTime())),
    ano: atras(364).filter(vale).map(d => diaDe(d.getTime())),
  }
}
// Lo de una casilla pulsada de «Cuándo lo usas» (28-nov: «que los cuadrados sean clicables», en
// una tarjeta, «de forma que veas claro la media o lo de ese día, tanto de la hora como de la semana»): lo de esa hora y lo
// del día entero, en cada modo, si lo hay (null, si no)
export type TresModos = Record<ModoHoras, number | null>
export type DetalleHora = { hora: TresModos; dia: TresModos }
export function detalleHora(g: CuotaGlobal, ahora: number, fila: string, hora: number): DetalleHora {
  const d = diasDeFila(fila, ahora)
  const suma = (l: number[]) => l.reduce((s, x) => s + x, 0)
  const hayDatos = (dias: string[]) => dias.some(x => Array.isArray(g.horas[x]) && !(g.fuera ?? []).includes(x))
  const deHoy = d.semana.length === 1 && d.semana[0] === diaDe(ahora)
  const out: DetalleHora = { hora: { ano: null, mes: null, semana: null }, dia: { ano: null, mes: null, semana: null } }
  for (const m of ['ano', 'mes', 'semana'] as ModoHoras[]) {
    if (!d[m].length || !hayDatos(d[m])) continue
    const v = mediaDe(g, d[m], ahora)
    out.dia[m] = suma(v)
    // de hoy, una hora que aún no ha llegado no tiene nada que decir
    out.hora[m] = m === 'semana' && deHoy && hora > new Date(ahora).getHours() ? null : v[hora] ?? 0
  }
  return out
}
