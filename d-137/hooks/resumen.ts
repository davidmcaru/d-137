// El resumen de un trimestre o de un año (/resumen): sus cifras, de lo que ya guarda el mod. Aquí, sin dibujar nada: qué
// periodos hay y lo de cada uno. La página (recursos/resumen) saca de ellas los titulares, y la monta resumen-pagina.ts.
// Ninguna cifra sale de leer conversaciones
import type { Asignado, Entregado, Historico, Registro } from '../types'
import { diaDe, nombreTag } from './fichas'
import { costeDe, cuentan, precioDe } from './historico'

const suma = (l: number[]) => l.reduce((s, x) => s + x, 0)
const HORA = 3600000
const horas = (ms: number) => ms / HORA
const dos = (n: number) => String(n).padStart(2, '0')
const fechaDe = (dia: string) => new Date(`${dia}T12:00:00`)
const masDias = (dia: string, n: number) => {
  const d = fechaDe(dia)
  d.setDate(d.getDate() + n)
  return diaDe(d.getTime())
}
const entreDias = (a: string, b: string) => Math.round((fechaDe(b).getTime() - fechaDe(a).getTime()) / 86400000)
const ultimoDe = (mes: string) => {
  const [a = 0, m = 1] = mes.split('-').map(Number)
  return `${mes}-${dos(new Date(a, m, 0).getDate())}`
}

// Los periodos: un trimestre lleva el nombre de su estación
export type Estacion = 'invierno' | 'primavera' | 'verano' | 'otoño'
export const ESTACIONES: Estacion[] = ['invierno', 'primavera', 'verano', 'otoño']
export type Periodo = { clase: 'trimestre' | 'ano'; id: string; ano: number; trimestre: number; desde: string; hasta: string }
export const trimestreDe = (ano: number, t: number): Periodo => ({
  clase: 'trimestre', id: `${ESTACIONES[t - 1]}-${ano}`.replace('ñ', 'n'), ano, trimestre: t,
  desde: `${ano}-${dos(t * 3 - 2)}-01`, hasta: ultimoDe(`${ano}-${dos(t * 3)}`),
})
export const anoDe = (ano: number): Periodo => ({ clase: 'ano', id: String(ano), ano, trimestre: 0, desde: `${ano}-01-01`, hasta: `${ano}-12-31` })
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
// Cómo se dice en una frase: «otoño de 2026», o «2026»
export const nombrePeriodo = (p: Periodo) => (p.clase === 'ano' ? String(p.ano) : `${ESTACIONES[p.trimestre - 1]} de ${p.ano}`)
// Cómo se dice en la pregunta: «Otoño: octubre a diciembre de 2026», o «2026, entero»; si no ha acabado, lo que va
export function etiquetaDe(p: Periodo, ahora: number): string {
  const hoy = diaDe(ahora)
  const va = entreDias(hoy, p.hasta) > 7
  if (p.clase === 'ano') return va ? `${p.ano}, lo que va de año` : `${p.ano}, entero`
  const e = ESTACIONES[p.trimestre - 1] as string
  const nombre = `${e[0]?.toUpperCase()}${e.slice(1)}`
  return va ? `${nombre} de ${p.ano}, lo que va` : `${nombre}: ${MESES[p.trimestre * 3 - 3]} a ${MESES[p.trimestre * 3 - 1]} de ${p.ano}`
}

type Dias = Historico['dias']
const conAlgo = (x: Dias[string]) => x.tok > 0 || x.usd > 0 || x.activa > 0
// Cuántos días de trabajo hay guardados en un periodo
function diasEn(hs: Historico[], ahora: number): (p: Periodo) => number {
  const hoy = diaDe(ahora)
  const dias = new Set(cuentan(hs).flatMap(h => Object.entries(h.dias).filter(([d, x]) => d <= hoy && conAlgo(x)).map(([d]) => d)))
  return p => [...dias].filter(d => d >= p.desde && d <= p.hasta).length
}
// Los periodos con algo que contar, y primero el que más se espera: el trimestre de ahora si ya va por la mitad o, si no, el de
// antes; después, el año, y luego los demás. Un año con lo de un solo trimestre no se ofrece: sería lo mismo
export function periodosDe(hs: Historico[], ahora: number): Periodo[] {
  const hoy = diaDe(ahora)
  const hay = diasEn(hs, ahora)
  const ano = Number(hoy.slice(0, 4))
  const t = Math.ceil(Number(hoy.slice(5, 7)) / 3)
  const este = trimestreDe(ano, t)
  const otro = t > 1 ? trimestreDe(ano, t - 1) : trimestreDe(ano - 1, 4)
  const aMedias = entreDias(este.desde, hoy) < 45
  const anos = [anoDe(ano), anoDe(ano - 1)].filter(p => {
    const con = [1, 2, 3, 4].filter(q => hay(trimestreDe(p.ano, q)) > 0)
    return con.length > 1
  })
  const lista = aMedias ? [otro, este, ...anos.reverse()] : [este, ...anos.slice(0, 1), otro, ...anos.slice(1)]
  // con menos de tres días de trabajo no hay nada que resumir
  return lista.filter(p => hay(p) >= 3).slice(0, 4)
}

// Lo que se escribe detrás de la orden, o en «Otra» de la pregunta: «otoño», «verano 2026», «2026», «año», «trimestre». Una
// estación sin año es la última que ha empezado. Con `hay`, si tiene algo guardado; sin nada que lo diga, null
export const llano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
export function periodoDicho(texto: string, hs: Historico[], ahora: number): { p: Periodo; hay: boolean } | null {
  const t = llano(texto)
  const este = Number(diaDe(ahora).slice(0, 4))
  const ano = Number(/\b20\d\d\b/.exec(t)?.[0] ?? 0)
  const q = ESTACIONES.findIndex(e => t.includes(llano(e))) + 1
  const lista = periodosDe(hs, ahora)
  const p = q ? trimestreDe(ano || (trimestreDe(este, q).desde <= diaDe(ahora) ? este : este - 1), q)
    : ano ? anoDe(ano)
      : /\b(ano|anual)\b/.test(t) ? lista.find(x => x.clase === 'ano') ?? anoDe(este)
        : /\btrimestr/.test(t) ? lista.find(x => x.clase === 'trimestre') : undefined
  return p ? { p, hay: diasEn(hs, ahora)(p) > 0 } : null
}

export type Persona = { nombre: string; tag: string | null; h: number }
export type Resumen = {
  periodo: Periodo
  // hasta qué día hay datos
  hoy: string
  total: { h: number; usd: number; tok: number; ses: number; dias: number; estimado: boolean }
  // cuántos meses lleva el periodo (con decimales, si el último va a medias), para las medias
  mesesN: number
  meses: { mes: string; h: number }[]
  dias: Record<string, { h: number }>
  // lo de antes, al mes, para comparar: de qué meses sale
  antes: { meses: string[]; entero: boolean; h: number } | null
  sesiones: (Persona & { de: string; a: string })[]
  dia: { dia: string; h: number; ses: Persona[] }
  // el rato más largo sin parar
  rato: { h: number }
  racha: { n: number; de: string; a: string }
  // la semana que más, por su lunes
  semana: { lunes: string; h: number }
  reparto: { tag: string; nombre: string; n: number; h: number }[]
  decisiones: { total: number; contestadas: number; rec: number; otra: number } | null
  entregado: { total: number } | null
}

export function cifrasDe(p: Periodo, o: { hs: Historico[]; regs: Registro[]; asignados: Asignado[]; entregados: Entregado[]; ahora: number }): Resumen {
  const hoy = [diaDe(o.ahora), p.hasta].sort()[0] as string
  const en = (d: string) => d >= p.desde && d <= hoy
  const hs = cuentan(o.hs)
  const precio = precioDe(hs)
  const tags = new Map<string, string>()
  for (const r of o.regs) if (r.tag) tags.set(r.id, r.tag)
  for (const a of o.asignados) for (const id of a.ids) tags.set(id, a.tag)

  // cada día de cada sesión, una vez: de ahí sale todo lo demás
  const dias: Resumen['dias'] = {}
  const meses = new Map<string, number>()
  const sesiones = new Map<string, Persona & { de: string; a: string; dias: Record<string, number> }>()
  const total = { h: 0, usd: 0, tok: 0 }
  let estimado = false
  let rato = 0
  let primero = hoy
  for (const h of hs) {
    const sinCoste = costeDe(h) <= 0
    for (const [d, x] of Object.entries(h.dias)) {
      if (!conAlgo(x)) continue
      if (d < primero) primero = d
      if (!en(d)) continue
      const [t, usd] = [horas(x.activa), sinCoste ? x.peso * precio : x.usd]
      if (sinCoste && usd > 0) estimado = true
      const s = sesiones.get(h.id) ?? { nombre: h.nombre, tag: tags.get(h.id) ?? null, h: 0, de: d, a: d, dias: {} }
      sesiones.set(h.id, s)
      total.h += t
      total.usd += usd
      total.tok += x.tok
      meses.set(d.slice(0, 7), (meses.get(d.slice(0, 7)) ?? 0) + t)
      dias[d] = { h: (dias[d]?.h ?? 0) + t }
      s.h += t
      s.dias[d] = t
      if (d < s.de) s.de = d
      if (d > s.a) s.a = d
      rato = Math.max(rato, horas(x.maxT))
    }
  }
  const lista = [...sesiones.values()].sort((a, b) => b.h - a.h)
  // los meses del periodo, del primero con algo al último, también los que quedaron a cero en medio
  const conDatos = [...meses.keys()].sort()
  const losMeses: Resumen['meses'] = []
  for (let m = conDatos[0]; m && m <= (conDatos[conDatos.length - 1] as string); m = masDias(ultimoDe(m), 1).slice(0, 7)) losMeses.push({ mes: m, h: meses.get(m) ?? 0 })
  // cuántos meses van: los enteros y la parte del último
  const primerDia = primero > p.desde ? primero : p.desde
  const parte = (mes: string) => {
    const n = Number(ultimoDe(mes).slice(8))
    const a = mes === primerDia.slice(0, 7) ? Number(primerDia.slice(8)) : 1
    const b = mes === hoy.slice(0, 7) ? Number(hoy.slice(8)) : n
    const v = (b - a + 1) / n
    return v > 0.9 ? 1 : Math.max(0, v)
  }
  const mesesN = Math.max(0.1, suma(losMeses.map(m => parte(m.mes))))

  // los días seguidos con algo de trabajo, la semana que más y el día que más
  const conTrabajo = Object.keys(dias).sort()
  let racha: Resumen['racha'] = { n: 0, de: '', a: '' }
  let va: string[] = []
  for (const d of conTrabajo) {
    va = va.length && entreDias(va[va.length - 1] as string, d) === 1 ? [...va, d] : [d]
    // (si empatan dos, la más reciente)
    if (va.length >= racha.n) racha = { n: va.length, de: va[0] as string, a: d }
  }
  const porSemana = new Map<string, number>()
  for (const d of conTrabajo) {
    const lunes = masDias(d, -((fechaDe(d).getDay() + 6) % 7))
    porSemana.set(lunes, (porSemana.get(lunes) ?? 0) + (dias[d]?.h ?? 0))
  }
  const [lunes = p.desde, hSemana = 0] = [...porSemana].sort((a, b) => b[1] - a[1])[0] ?? []
  const dia = conTrabajo.reduce((a, d) => ((dias[d]?.h ?? 0) > (dias[a]?.h ?? 0) ? d : a), conTrabajo[0] ?? p.desde)

  const reparto = new Map<string, Resumen['reparto'][number]>()
  for (const s of lista) {
    if (!s.tag) continue
    const x = reparto.get(s.tag) ?? { tag: s.tag, nombre: nombreTag(s.tag), n: 0, h: 0 }
    reparto.set(s.tag, x)
    x.n += 1
    x.h += s.h
  }

  // lo que te preguntan. Cuándo llegó cada una se sabe; con qué contestaste, solo por sesión: cuentan las que preguntaron en el periodo
  const dec = { total: 0, contestadas: 0, rec: 0, otra: 0 }
  for (const r of o.regs) {
    const q = r.sesion?.preguntas
    const suyas = (q?.cuando ?? []).map(diaDe).filter(en).length
    if (!q || !suyas) continue
    dec.total += suyas
    dec.contestadas += q.contestadas
    dec.rec += q.rec
    dec.otra += q.otra
  }
  const entregados = suma(o.entregados.map(g => (g.lista ?? []).filter(e => !!e.cuando && en(diaDe(e.cuando))).length))

  // el periodo de antes, al mes: sus meses enteros, que el primero que se guardó puede ir a medias
  const previo = p.clase === 'ano' ? anoDe(p.ano - 1) : p.trimestre > 1 ? trimestreDe(p.ano, p.trimestre - 1) : trimestreDe(p.ano - 1, 4)
  const deAntes = new Map<string, number>()
  for (const h of hs) {
    for (const [d, x] of Object.entries(h.dias)) {
      const m = d.slice(0, 7)
      if (d >= previo.desde && d <= previo.hasta && conAlgo(x) && `${m}-05` >= primero) deAntes.set(m, (deAntes.get(m) ?? 0) + horas(x.activa))
    }
  }
  const suyos = [...deAntes.keys()].sort()
  const hAntes = suma([...deAntes.values()])

  return {
    periodo: p, hoy, mesesN, meses: losMeses, dias, racha, rato: { h: rato }, semana: { lunes, h: hSemana },
    total: { ...total, ses: sesiones.size, dias: conTrabajo.length, estimado },
    antes: hAntes >= 1 ? { meses: suyos, entero: suyos.length === (p.clase === 'ano' ? 12 : 3), h: hAntes / suyos.length } : null,
    sesiones: lista.slice(0, 8).map(({ dias: _dias, ...s }) => s),
    dia: { dia, h: dias[dia]?.h ?? 0, ses: lista.filter(s => (s.dias[dia] ?? 0) > 0).map(s => ({ nombre: s.nombre, tag: s.tag, h: s.dias[dia] ?? 0 })).sort((a, b) => b.h - a.h) },
    reparto: [...reparto.values()].sort((a, b) => b.h - a.h),
    decisiones: dec.total ? dec : null,
    entregado: entregados ? { total: entregados } : null,
  }
}
