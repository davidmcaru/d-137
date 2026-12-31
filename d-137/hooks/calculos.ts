// Las cuentas de la cuota, sin dibujar nada. Claude Code solo da el % de la semana y de las 5 horas de la cuenta entera;
// lo de cada sesión sale de lo que cuesta cada una (el coste en dólares que lleva su motor): el % de un día, repartido
// según lo que costó cada sesión ese día. Con varias sesiones a la vez, restar el % de antes y el de después contaría lo
// de todas en cada una
import type { CuotaGlobal, Cuota, Ficha, Lectura, OtraCuenta, Registro } from '../types'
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

// Con más de una cuenta (17-dic): si a esa hora se usaba otra; y si ese día se usó otra más de la mitad, que entonces no es
// un día de esta ni cuenta en sus medias (contarlo como cero las bajaría sin que hubieras parado)
const deOtra = (g: CuotaGlobal, dia: string, hora: number) => g.otra?.[dia]?.[hora] === '1'
const diaDeOtra = (g: CuotaGlobal, dia: string) => (g.otra?.[dia]?.split('1').length ?? 1) - 1 > 12
// Lo de cada sesión con esta cuenta: sin lo que gastó en las horas en que se usaba otra
export function deEstaCuenta(registros: Registro[], g: CuotaGlobal): Registro[] {
  const otra = g.otra ?? {}
  const solo = (l: number[] | undefined, m: string) => l?.map((v, h) => (m[h] === '1' ? 0 : v))
  return registros.map(r => (!Object.keys(r.dias).some(d => otra[d]) ? r : {
    ...r,
    dias: Object.fromEntries(Object.entries(r.dias).map(([d, x]) => {
      const m = otra[d]
      if (!m) return [d, x]
      const usdH = solo(x.usdH, m)
      const tokH = solo(x.tokH, m)
      const suma = (l: number[]) => l.reduce((a, b) => a + (b ?? 0), 0)
      return [d, { ...x, usd: usdH ? suma(usdH) : diaDeOtra(g, d) ? 0 : x.usd, ...(usdH ? { usdH } : {}), ...(tokH ? { tokH, tok: suma(tokH) } : {}) }]
    })),
  }))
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
export function mejorLectura(lecturas: Lectura[]): { semana?: number; renueva?: string; horas?: number; renuevaHoras?: string } {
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
  return { semana, renueva, horas, renuevaHoras: renuevaH }
}
// Las 5 horas, con la lectura más nueva de las sesiones de esta cuenta (17-dic: una sesión recién recargada, que aún no había
// preguntado nada, no las sabía): cuánto va y cuándo se renuevan; si ya se han renovado, cero
export function cincoHoras(cuota: Cuota, yo: Ficha | null, otras: Ficha[], ahora: number): { pct: number; fin?: number } | null {
  const mia: Lectura[] = cuota.horas ? [{ horas: cuota.horas.pct, renuevaHoras: cuota.horas.resetsAt, cuando: ahora }] : []
  const deOtras = otras.filter(f => (f.cuenta ?? '') === (yo?.cuenta ?? '')).map(f => f.lectura).filter((l): l is Lectura => !!l)
  const m = mejorLectura([...mia, ...deOtras])
  if (typeof m.horas !== 'number') return null
  const fin = fechaDe(m.renuevaHoras)
  return fin !== null && fin <= ahora ? { pct: 0 } : { pct: m.horas, ...(fin !== null ? { fin } : {}) }
}
// Cómo van las dos cuotas ahora, para las fichas de Sesión y de Cuota: lo gastado de cada una (nada, si aún no se sabe) y por dónde
// va su tiempo, de 0 a 1. La de la semana, la de esta sesión o la de todas, si es de esta semana
export type Cuotas = { semana?: number; inicio: number; fin: number; vaSemana: number; horas?: number; vaHoras?: number }
export function cuotas(cuota: Cuota, g: CuotaGlobal, yo: Ficha | null, otras: Ficha[], ahora: number): Cuotas {
  const v = ventanaSemana(cuota, g, ahora)
  const sabidas = [deEstaSemana(cuota.semana, v.fin), deEstaSemana(g.ultimo, v.fin)].filter((x): x is number => typeof x === 'number')
  const cinco = cincoHoras(cuota, yo, otras, ahora)
  return {
    ...v, vaSemana: (ahora - v.inicio) / (v.fin - v.inicio), ...(sabidas.length ? { semana: Math.max(...sabidas) } : {}),
    ...(cinco ? { horas: cinco.pct, ...(cinco.fin ? { vaHoras: Math.max(0, 1 - (cinco.fin - ahora) / (5 * 3600000)) } : {}) } : {}),
  }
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
// Lo que sueles gastar un día como ese: la media de ese día de la semana en las `semanas` de antes, o null si no hay ninguna. Lo usan la semana
// día a día y la barra de «Hoy», para que digan lo mismo
export function mediaDelDia(g: CuotaGlobal, dia: string, semanas: number): number | null {
  const fecha = new Date(`${dia}T12:00:00`)
  const primero = Object.keys(g.dias).sort()[0]
  const previos: number[] = []
  for (let k = 1; primero && k <= semanas; k += 1) {
    const dk = diaDe(fecha.getTime() - k * SEMANA)
    // de ahí para atrás ya no hay datos (con el histórico, `semanas` no tiene fin)
    if (dk < primero) break
    if ((g.fuera ?? []).includes(dk) || diaDeOtra(g, dk)) continue
    previos.push(usoDia(g, dk) ?? 0)
  }
  return previos.length ? previos.reduce((s, v) => s + v, 0) / previos.length : null
}
const NOMBRES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
export const nombreDia = (dia: string) => NOMBRES[new Date(`${dia}T12:00:00`).getDay()] ?? ''
// Los siete días de la semana de la cuota, desde el de la renovación
export const diasCuota = (inicio: number, ahora: number) =>
  Array.from({ length: 7 }, (_, i) => diaDe(inicio + 3600000 + i * DIA)).map(dia => ({ dia, nombre: nombreDia(dia), hoy: dia === diaDe(ahora) }))
// La media de cada día, la de ese día de la semana en las `semanas` de antes: 4 (el mes), 52 (el año) o todas (el histórico,
// con Infinity), con sus botones (28-nov: «3 botones con opciones mes, trimestre y año»; desde el 1-dic, el histórico en
// vez del trimestre). Como en «Cuándo lo usas», los días sin nada desde el primero apuntado cuentan como cero, y los
// apartados (`fuera`) no cuentan
export function semanaDiaADia(g: CuotaGlobal, cuota: Cuota, ahora: number, semanas = 4): DiaSemana[] {
  const fin = fechaDe(cuota.semana?.resetsAt) ?? ahora + DIA
  const hoy = diaDe(ahora)
  const usado = cuota.semana?.pct ?? 0
  const ventana = diasCuota(fin - SEMANA, ahora).map(x => x.dia)
  const quedan = ventana.filter(d => d > hoy).length
  const toca = quedan > 0 ? Math.max(0, 100 - usado) / quedan : null
  const cambios = new Set([diaDe(fin - SEMANA), diaDe(fin)])
  const deLunes = (d: string) => (new Date(`${d}T12:00:00`).getDay() + 6) % 7
  const dias = [...ventana].sort((a, b) => deLunes(a) - deLunes(b))
  const primero = Object.keys(g.dias).sort()[0] ?? hoy
  return dias.map(d => ({
    dia: d,
    nombre: nombreDia(d),
    // un día que ya ha llegado sin nada apuntado, desde el primero con datos, vale 0, con su barra mínima y su «0,0»
    // (1-dic); uno apartado, no se sabe
    valor: d <= hoy ? usoDia(g, d) ?? (d >= primero && !(g.fuera ?? []).includes(d) ? 0 : null) : null,
    media: mediaDelDia(g, d, semanas),
    toca: d <= hoy ? null : toca,
    hoy: d === hoy,
    renueva: cambios.has(d),
  }))
}

// En cuánto acabó la semana de antes: lo de sus días, y de los dos en que se renovó, solo su parte
export function semanaPasada(g: CuotaGlobal, inicio: number): number | null {
  const [primero = '', ...demas] = diasCuota(inicio - SEMANA, inicio).map(x => x.dia)
  const d = g.dias[primero]
  const partes = [d ? Math.max(0, d.fin - d.ini) : null, ...demas.map(x => usoDia(g, x)), g.dias[diaDe(inicio)]?.antes ?? null]
  return partes.some(x => x !== null) ? Math.min(100, partes.reduce<number>((s, x) => s + (x ?? 0), 0)) : null
}
// La semana de la otra cuenta: lo que llevaba la última vez que se usó, o cero si ya se ha renovado, y por dónde va su tiempo
export function deOtraCuenta(o: OtraCuenta, ahora: number): { pct: number; va?: number } {
  if (fechaDe(o.resetsAt) === null) return { pct: o.pct }
  const v = ventanaSemana({ semana: o }, { dias: {}, horas: {} }, ahora)
  return { pct: deEstaSemana(o, v.fin) ?? 0, va: (ahora - v.inicio) / (v.fin - v.inicio) }
}
// La barra de arriba de Cuota (17-dic), y la que sigue al pulsar su botón: lo de hoy, la semana pasada y la otra cuenta, si la hay. Sale en la
// de hoy (1.8.0; hasta entonces, en la otra cuenta, y si no la usabas salía una barra vacía)
export type BarraPortales = 'hoy' | 'pasada' | 'otra'
export const barraDe = (v: unknown, hayOtra: boolean): BarraPortales => (v === 'pasada' || (v === 'otra' && hayOtra) ? v : 'hoy')
export const siguienteBarra = (v: unknown, hayOtra: boolean): BarraPortales => {
  const b = barraDe(v, hayOtra)
  return b === 'hoy' ? 'pasada' : b === 'pasada' && hayOtra ? 'otra' : 'hoy'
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
// bloques al final no me sirven de nada»). Plegado, desde el 1-dic, la semana y el finde enteros, no un día
// medio: con «Semana», lo que llevas en esta semana de la cuota,
// de lunes a viernes y el finde, sumados; con los demás, lo de una semana normal (la media de un día, por cinco y por dos).
// Hoy, con «Semana», lo de hoy, y con los demás, la media de ese día. Desplegado, cada día: con «Semana», los de esta semana
// de la cuota (de la renovación a la siguiente, puestos de lunes a domingo, como «La semana, día a día»), y con los demás, la
// media de cada día de la semana. Sin datos (un día que aún no ha llegado), null
// (`id`: la fila, para su casilla pulsada: entre, finde y hoy, plegado; lun… dom, desplegado; `dias`: cuántos días suma, para
// que el color sea el de un día; `toca`: lo que te toca gastar en cada hora que falta, en verde, con «Semana», y también el de un día: en la
// semana y el finde, la media de los que faltan; `renueva`: la hora a la que se renueva la cuota, en la fila de ese día)
export type FilaHoras = {
  id: string; nombre: string; valores: number[] | null; fuerte?: boolean; dias?: number; toca?: (number | null)[]; renueva?: number
}
const finde = (d: Date) => d.getDay() === 0 || d.getDay() === 6
const ceros = () => Array.from({ length: 24 }, () => 0)
const dos = (n: number) => String(n).padStart(2, '0')
// La media de cada hora entre los días con datos; de hoy, solo las horas que ya han pasado: las que faltan aún no han
// llegado, y contarlas como cero bajaría la media de la tarde a mitad del día
// Los días sin nada apuntado, desde el primero que lo tiene, cuentan como cero: ese día no se usó desde este PC (28-nov:
// la media salía más alta de lo que era, porque solo contaba los días con algo)
// Y los apartados (`fuera`: días con datos falsos), no cuentan, ni las horas en que se usaba otra
// cuenta (17-dic)
function mediaDe(g: CuotaGlobal, dias: string[], ahora: number): number[] {
  const hoy = diaDe(ahora)
  const hora = new Date(ahora).getHours()
  const primero = Object.keys(g.horas).sort()[0] ?? hoy
  const validos = dias.filter(d => d >= primero && !(g.fuera ?? []).includes(d))
  return ceros().map((_, h) => {
    const filas = validos.filter(d => !(d === hoy && h > hora) && !deOtra(g, d, h)).map(d => g.horas[d])
    return filas.length ? filas.reduce((s, f) => s + (f?.[h] ?? 0), 0) / filas.length : 0
  })
}

// La semana de la cuota (de ventanaSemana) y lo que te toca de aquí a la renovación (tocaHasta), para «Cuándo lo usas»;
// sin ella, la de lunes a domingo
export type SemanaCuota = { inicio: number; fin: number; toca?: Toca }
const semanaDeLunes = (ahora: number): SemanaCuota => {
  const ini = new Date(lunesDe(ahora))
  ini.setHours(0, 0, 0, 0)
  const fin = new Date(lunesDe(ahora) + 7 * DIA)
  fin.setHours(0, 0, 0, 0)
  return { inicio: ini.getTime(), fin: fin.getTime() }
}
// Dónde cae, dentro de la semana de la cuota, un día de la semana (0, domingo… 6) a una hora: la fecha de su principio o, el
// día en que se renueva y antes de su hora, la de su final; y el momento en que empieza esa hora
function enLaSemana(s: SemanaCuota, dia: number, hora: number): { dia: string; t: number } {
  const m0 = new Date(`${diaDe(s.inicio)}T12:00:00`)
  const k = (dia - m0.getDay() + 7) % 7
  const fecha = k === 0 && hora < new Date(s.inicio).getHours() ? diaDe(s.fin) : diaDe(m0.getTime() + k * DIA)
  return { dia: fecha, t: new Date(`${fecha}T${dos(hora)}:00:00`).getTime() }
}
// Una fila con «Semana», en esta semana de la cuota: lo de cada hora que ya ha empezado (sumado, en la semana y el finde) y,
// en las que faltan, las claves de lo que te toca (`claves`: una por cada día que falta; en la semana y el finde, desde la 1.8.0, que plegados
// salían vacíos); donde ya has gastado algo, ninguna, que manda lo gastado; `dias`, los días que ya han empezado. Un día de antes del primero con algo apuntado no cuenta, como en las medias: aún no se apuntaba nada
type FilaSemana = { valores: number[]; pasada: boolean[]; claves: string[][]; dias: number; alguna: boolean }
function filaSemana(g: CuotaGlobal, ahora: number, s: SemanaCuota, id: string): FilaSemana | null {
  const fuera = g.fuera ?? []
  const primero = Object.keys(g.horas).sort()[0]
  const w = NOMBRES.indexOf(id)
  const ws = id === 'entre' ? [1, 2, 3, 4, 5] : id === 'finde' ? [6, 0] : id === 'hoy' ? [new Date(ahora).getDay()] : w >= 0 ? [w] : []
  if (!ws.length) return null
  const valores = ceros()
  const pasada = valores.map(() => false)
  const claves: string[][] = valores.map(() => [])
  const empezados = new Set<number>()
  for (const dia of ws) {
    for (let h = 0; h < 24; h += 1) {
      const x = id === 'hoy' ? { dia: diaDe(ahora), t: new Date(`${diaDe(ahora)}T${dos(h)}:00:00`).getTime() } : enLaSemana(s, dia, h)
      if (primero && x.dia < primero) continue
      if (x.t <= ahora) {
        pasada[h] = true
        empezados.add(dia)
        if (!fuera.includes(x.dia)) valores[h] = (valores[h] ?? 0) + (g.horas[x.dia]?.[h] ?? 0)
      } else if (x.t < s.fin) claves[h]?.push(`${x.dia}|${h}`)
    }
  }
  return { valores, pasada, claves: claves.map((k, h) => ((valores[h] ?? 0) > 0 ? [] : k)), dias: Math.max(1, empezados.size), alguna: empezados.size > 0 }
}

// Lo que te toca gastar cada hora de aquí a la renovación para llegar al 100 % (1-dic): lo que queda, repartido entre
// las horas que faltan, desde la siguiente, según lo que sueles gastar a cada hora en las 12 semanas de antes (mitad ese día
// de la semana, mitad todos los días, y suavizado con la hora de antes y la de después, para que una sola noche no mande),
// sin pasar en ninguna de lo máximo que has gastado en una hora en ese tiempo (el tope suele ser el
// límite de 5 horas: sale de lo tuyo); lo que pase, a las demás, y lo que no quepa, `sobra`. `suele`, lo de tu costumbre en cada
// hora que falta, y `ritmo`, su suma: lo que gastarías a tu ritmo. Las claves, «día|hora»
export type Toca = { horas: Record<string, number>; suele: Record<string, number>; sobra: number; ritmo: number; queda: number }
export const SEMANAS_COSTUMBRE = 12
export function tocaHasta(g: CuotaGlobal, usado: number, ahora: number, fin: number): Toca {
  const queda = Math.max(0, 100 - usado)
  const hoy = diaDe(ahora)
  const mediodia = new Date(`${hoy}T12:00:00`).getTime()
  const primero = Object.keys(g.horas).sort()[0] ?? hoy
  const fuera = g.fuera ?? []
  const dias = Array.from({ length: SEMANAS_COSTUMBRE * 7 }, (_, i) => new Date(mediodia - (i + 1) * DIA))
    .filter(d => diaDe(d.getTime()) >= primero && !fuera.includes(diaDe(d.getTime())))
  const media = (ds: Date[], h: number) => {
    const con = ds.map(d => diaDe(d.getTime())).filter(d => !deOtra(g, d, h))
    return con.length ? con.reduce((s, d) => s + (g.horas[d]?.[h] ?? 0), 0) / con.length : 0
  }
  const perfiles: Record<number, number[]> = {}
  const perfil = (sem: number): number[] => {
    const ya = perfiles[sem]
    if (ya) return ya
    const delDia = dias.filter(d => d.getDay() === sem)
    const crudo = ceros().map((_, h) => 0.5 * media(delDia, h) + 0.5 * media(dias, h))
    const suave = crudo.map((v, h) => 0.25 * (crudo[(h + 23) % 24] ?? 0) + 0.5 * v + 0.25 * (crudo[(h + 1) % 24] ?? 0))
    perfiles[sem] = suave
    return suave
  }
  const tope = Math.max(0, ...dias.map(d => Math.max(0, ...(g.horas[diaDe(d.getTime())] ?? [0]))))
  // las horas que faltan, de la siguiente a la de ahora hasta la de la renovación
  const horas: { clave: string; peso: number }[] = []
  for (let t = new Date(ahora).setMinutes(0, 0, 0) + 3600000; t < fin; t += 3600000) {
    const h = new Date(t).getHours()
    horas.push({ clave: `${diaDe(t)}|${h}`, peso: perfil(new Date(t).getDay())[h] ?? 0 })
  }
  // el reparto: en proporción a tu costumbre; lo que pase del tope de una hora, otra vez entre las que no lo han pasado (sin
  // costumbre en ninguna, igual en todas)
  const cap = tope > 0 ? tope : Infinity
  const pesos = horas.map(x => x.peso)
  const out = pesos.map(() => 0)
  let libres = pesos.map((_, i) => i)
  let resto = queda
  for (let vuelta = 0; vuelta < 48 && resto > 1e-6 && libres.length; vuelta += 1) {
    const suma = libres.reduce((acc, i) => acc + (pesos[i] ?? 0), 0)
    let pasa = 0
    const siguen: number[] = []
    for (const i of libres) {
      const quiere = (out[i] ?? 0) + (suma > 0 ? (resto * (pesos[i] ?? 0)) / suma : resto / libres.length)
      if (quiere >= cap) {
        pasa += quiere - cap
        out[i] = cap
      } else {
        out[i] = quiere
        siguen.push(i)
      }
    }
    resto = pasa
    libres = siguen
  }
  const toca: Record<string, number> = {}
  const suele: Record<string, number> = {}
  horas.forEach((x, i) => {
    toca[x.clave] = out[i] ?? 0
    suele[x.clave] = x.peso
  })
  return { horas: toca, suele, sobra: resto, ritmo: pesos.reduce((acc, v) => acc + v, 0), queda }
}

// Los modos (28-nov: «que sea "año, mes y semana", así se entiende que una es del último año, otra del último mes y
// otra de la última semana»; antes, «Media» y «Esta semana»; y desde el 1-dic, el histórico, la de todos los días desde el
// primero con datos): el año, la media de las 52 semanas de antes de hoy; el
// mes, la de las 4 de antes; la semana, lo de esta semana de la cuota (desde el 1-dic; antes, de lunes a hoy). Hoy, con
// «Semana», lo de hoy; con los demás, la media de ese día de la semana, como los demás (28-nov: «año y mes no cambian
// en el día actual… tendría más sentido que sí»). La fila de los días entre semana, «Semana» (28-nov)
export type ModoHoras = 'historico' | 'ano' | 'mes' | 'semana'
export function horasDe(g: CuotaGlobal, ahora: number, abierto: boolean, modo: ModoHoras, sem?: SemanaCuota): FilaHoras[] {
  const s = sem ?? semanaDeLunes(ahora)
  const primeroH = Object.keys(g.horas).sort()[0]
  const hoyS = new Date(ahora).getDay()
  // con «Semana», lo de esta semana de la cuota y, en las horas que faltan de un día, lo que te toca
  const deSemana = (id: string, nombre: string): FilaHoras => {
    const f = filaSemana(g, ahora, s, id) as FilaSemana
    const toca = f.claves.map(ks => {
      const v = ks.reduce((acc, k) => acc + (s.toca?.horas[k] ?? 0), 0) / Math.max(1, ks.length)
      return v > 0.005 ? v : null
    })
    return { id, nombre, valores: f.alguna ? f.valores : null, dias: f.dias, ...(toca.some(v => v !== null) ? { toca } : {}) }
  }
  if (!abierto) {
    if (modo === 'semana') return [deSemana('entre', 'Semana'), deSemana('finde', 'Finde'), { ...deSemana('hoy', 'Hoy'), fuerte: true, dias: 1 }]
    // con los demás, una semana normal: la media de un día, por los días de la semana y del finde
    const fila = (id: string, nombre: string, n: number): FilaHoras => {
      const d = diasDeFila(id, ahora, primeroH)[modo]
      return { id, nombre, valores: d.length ? mediaDe(g, d, ahora).map(v => v * n) : null, dias: n }
    }
    return [fila('entre', 'Semana', 5), fila('finde', 'Finde', 2), { ...fila('hoy', 'Hoy', 1), fuerte: true }]
  }
  return [1, 2, 3, 4, 5, 6, 0].map(w => {
    const id = NOMBRES[w] as string
    if (modo !== 'semana') return { id, nombre: id, valores: mediaDe(g, diasDeFila(id, ahora, primeroH)[modo], ahora), fuerte: w === hoyS }
    const f = deSemana(id, id)
    // la raya de la renovación, en el día y a la hora en que se renueva
    return { ...f, fuerte: w === hoyS, dias: 1, ...(w === new Date(s.fin).getDay() ? { renueva: new Date(s.fin).getHours() } : {}) }
  })
}
// El lunes de esta semana, a mediodía (para contar días sin líos con el cambio de hora)
const lunesDe = (ahora: number) => {
  const m = new Date(`${diaDe(ahora)}T12:00:00`)
  return m.getTime() - ((m.getDay() + 6) % 7) * DIA
}
// Los días de una fila en cada modo: los de esta semana (de lunes a hoy), los de las 4 semanas de antes de hoy y los de las
// 52 de antes, y con el histórico, todos los de antes desde el primero con datos (`primero`; sin él, como el año). Las filas:
// entre (los días entre semana), finde, hoy y cada día de la semana (lun… dom); «semana», los siete de esta semana
export function diasDeFila(id: string, ahora: number, primero?: string): Record<ModoHoras, string[]> {
  const hoy = diaDe(ahora)
  const lunes = lunesDe(ahora)
  const semana = Array.from({ length: 7 }, (_, i) => new Date(lunes + i * DIA))
  // desde el mediodía de hoy, como el lunes: contando desde ahora, junto a la medianoche de un cambio de hora se saltaba un
  // día y se repetía otro (la revisión del 28-nov)
  const mediodia = new Date(`${hoy}T12:00:00`).getTime()
  const atras = (n: number) => Array.from({ length: n }, (_, i) => new Date(mediodia - (i + 1) * DIA))
  if (id === 'semana') return { semana: semana.map(d => diaDe(d.getTime())), mes: [], ano: [], historico: [] }
  const vale = (d: Date) => (id === 'entre' ? !finde(d) : id === 'finde' ? finde(d)
    : id === 'hoy' ? d.getDay() === new Date(ahora).getDay() : NOMBRES[d.getDay()] === id)
  return {
    semana: id === 'hoy' ? [hoy] : semana.filter(d => vale(d) && diaDe(d.getTime()) <= hoy).map(d => diaDe(d.getTime())),
    mes: atras(28).filter(vale).map(d => diaDe(d.getTime())),
    ano: atras(364).filter(vale).map(d => diaDe(d.getTime())),
    historico: atras(primero ? Math.max(364, Math.round((mediodia - new Date(`${primero}T12:00:00`).getTime()) / DIA)) : 364)
      .filter(vale).map(d => diaDe(d.getTime())),
  }
}
// Lo de una casilla pulsada de «Cuándo lo usas» (28-nov: «que los cuadrados sean clicables», en
// una tarjeta, «de forma que veas claro la media o lo de ese día, tanto de la hora como de la semana»): lo de esa hora y lo
// del día entero (o de la semana y del finde enteros, plegado), en cada modo, si lo hay (null, si no); y, con «Semana», en una
// hora que aún no ha llegado, lo que te toca y lo que sueles gastar a esa hora (1-dic)
export type TresModos = Record<ModoHoras, number | null>
export type DetalleHora = { hora: TresModos; dia: TresModos; toca?: number; suele?: number }
export function detalleHora(g: CuotaGlobal, ahora: number, fila: string, hora: number, sem?: SemanaCuota): DetalleHora {
  const s = sem ?? semanaDeLunes(ahora)
  const d = diasDeFila(fila, ahora, Object.keys(g.horas).sort()[0])
  const suma = (l: number[]) => l.reduce((acc, x) => acc + x, 0)
  const hayDatos = (dias: string[]) => dias.some(x => Array.isArray(g.horas[x]) && !(g.fuera ?? []).includes(x))
  const n = fila === 'entre' ? 5 : fila === 'finde' ? 2 : 1
  const out: DetalleHora = {
    hora: { historico: null, ano: null, mes: null, semana: null }, dia: { historico: null, ano: null, mes: null, semana: null },
  }
  for (const m of ['historico', 'ano', 'mes'] as ModoHoras[]) {
    if (!d[m].length || !hayDatos(d[m])) continue
    const v = mediaDe(g, d[m], ahora).map(x => x * n)
    out.dia[m] = suma(v)
    out.hora[m] = v[hora] ?? 0
  }
  // con «Semana», la fila tal como se ve: lo de esta semana de la cuota, y lo que te toca en una hora que aún no ha llegado
  const f = filaSemana(g, ahora, s, fila)
  if (f?.alguna) {
    out.dia.semana = suma(f.valores)
    out.hora.semana = f.pasada[hora] ? f.valores[hora] ?? 0 : null
  }
  // (en la semana y el finde, sumado, como lo demás de su tarjeta)
  const ks = (f?.claves[hora] ?? []).filter(k => typeof s.toca?.horas[k] === 'number')
  if (ks.length) {
    out.toca = suma(ks.map(k => s.toca?.horas[k] ?? 0))
    out.suele = suma(ks.map(k => s.toca?.suele[k] ?? 0))
  }
  return out
}
