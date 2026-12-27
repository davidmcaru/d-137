// Lo que hizo una sesión, para contrastarlo con lo que dice su cierre (desde la 1.7.0; lo contrasta comprueba.ts). Sale de su
// conversación, del disco y de git, no de lo que cuente Claude: los archivos que escribió, los que cambiaron en las carpetas de
// sus órdenes mientras corrían, los que cambiaron en su repo desde que empezó, lo que quitó, sus commits, las preguntas sin
// contestar y lo que sigue en marcha. Lo que cambie un programa en una carpeta que ninguna orden nombra, y que no sea la de la
// sesión ni un repo, no se ve
import type { Ficha, Rastro, Tarea } from '../types'
import { norm } from './fichas'
import { deBash, entera, quitadosDe, tocados } from './sesion'
import type { Analisis, Orden } from './sesion'

// Lo que dice git, o null si no puede (no es un repo, no hay git). `vale`, si salir con 1 no es un fallo (check-ignore)
export async function git($: any, dir: string, args: string[], o: { stdin?: string; vale?: boolean } = {}): Promise<string | null> {
  try {
    const r = await $.process.run(['git', '-C', dir, '-c', 'core.quotePath=false', ...args], { timeoutMs: 15000, ...(o.stdin !== undefined ? { stdin: o.stdin } : {}) })
    return r.exitCode === 0 || (o.vale && r.exitCode === 1) ? String(r.stdout) : null
  } catch {
    return null
  }
}
// Lo que un repo tiene sin commit, archivo a archivo: su ruta entera y si es que se ha quitado
export async function sinCommit($: any, raiz: string): Promise<{ ruta: string; quitado: boolean }[]> {
  const s = await git($, raiz, ['status', '--porcelain', '--untracked-files=all'])
  const sana = (p: string) => `${raiz}/${p.replace(/^"|"$/g, '')}`
  return (s ?? '').split(/\r?\n/).filter(Boolean).flatMap(l => {
    const [de = '', a] = l.slice(3).split(' -> ')
    return a ? [{ ruta: sana(de), quitado: true }, { ruta: sana(a), quitado: false }] : [{ ruta: sana(de), quitado: l.slice(0, 2).includes('D') }]
  })
}
export async function raizDe($: any, dir: string): Promise<string | null> {
  return (await git($, dir, ['rev-parse', '--show-toplevel']))?.trim() || null
}

// Lo de usar y tirar, que no va en un cierre: lo que se deja en el temporal, salvo que la sesión trabaje en él
const TEMPORAL = /\/(?:appdata\/local\/temp|tmp|scratchpad)\//
const HACE_COMMIT = /\bgit\b[^\n;|&]*?\s(?:commit|revert|cherry-pick)\b(?!-)/i
// La carpeta donde trabaja una orden: la del «cd» de delante o la suya; y su git, la de su -C
const sinComillas = (s: string) => s.replace(/^["']|["']$/g, '')
function carpetaDe(o: Orden): string {
  const c = /(?:^|[\s;&(])(?:cd|Set-Location|Push-Location)\s+(?:-LiteralPath\s+)?("[^"]*"|'[^']*'|[^\s;&)]+)/i.exec(o.texto)?.[1]
  return c ? entera(sinComillas(c), o.cwd) : o.cwd
}
function carpetaGit(o: Orden): string {
  const c = /\bgit\s+-C\s+("[^"]*"|'[^']*'|\S+)/.exec(o.texto)?.[1]
  return c ? entera(sinComillas(c), o.cwd) : carpetaDe(o)
}
const iso = (ms: number) => new Date(ms).toISOString().replace(/\.\d+Z$/, 'Z')
// Lo más que se guarda: con más, lo último
const TOPE = 1500

export async function rastroDe($: any, an: Analisis, o: {
  cwd: string; casa: string; ahora: number; marcha: Tarea[]; pasos: string[]; otras: Ficha[]
}): Promise<Rastro> {
  const enTemporal = TEMPORAL.test(`${norm(o.cwd)}/`)
  const casa = norm(o.casa)
  // nada de antes de que empezara es suyo
  const inicio = an.inicio ?? 0
  const fuera = (r: string) => r.includes('/.git/') || r.startsWith(`${casa}/d-137/`) || (r.startsWith(`${casa}/projects/`) && r.endsWith('.jsonl')) ||
    (!enTemporal && TEMPORAL.test(r))
  // lo que otra sesión abierta sabe que ha tocado ella
  const ajenos = new Set(o.otras.flatMap(f => [...(f.tocados ?? []), ...f.archivos.map(a => a.ruta)]))
  const suyos = new Map<string, Rastro['tocados'][number]>()
  for (const [r, x] of Object.entries(an.escritos)) {
    const nombre = deBash(x.nombre)
    if (!fuera(r)) suyos.set(r, { ruta: /^[a-z]:[\\/]|^[\\/]/i.test(nombre) ? nombre : r, cuando: x.t, con: 'herramienta' })
  }
  // las órdenes, todas otra vez y con más sitio: aquí importa no dejarse ninguna. Sin lo que solo mandó, que no lo cambió
  const nombres = new Map<string, string>()
  const porOrden = new Map<string, number>()
  await tocados($, { ...an, editados: {} }, new Set(), porOrden, o.ahora, casa, { tope: 40000, nombres, conCwd: true })
  // lo que quitaron o movieron, si ya no está
  const quitan = new Map<string, string>()
  for (const x of an.ordenes) {
    for (const r of quitadosDe(x.texto, x.cwd)) {
      if (quitan.has(r) || r.startsWith(`${casa}/`)) continue
      try {
        await $.fs.stat(r)
      } catch {
        quitan.set(r, x.texto)
      }
    }
  }
  for (const [r, t] of porOrden) {
    if (t < inicio || suyos.has(r) || quitan.has(r) || ajenos.has(r) || fuera(r)) continue
    const nombre = nombres.get(r)
    suyos.set(r, { ruta: nombre ? `${r.slice(0, r.length - nombre.length)}${nombre}` : r, cuando: t, con: 'orden' })
  }
  // y en su repo, lo que ha cambiado desde que empezó: con una orden, si fue mientras corría alguna
  const raiz = await raizDe($, o.cwd)
  const cambios = raiz ? await sinCommit($, raiz) : []
  const deGit = new Set(cambios.filter(c => c.quitado).map(c => norm(c.ruta)))
  // y lo que falta en el repo sin que ninguna orden suya lo explique
  for (const r of deGit) if (!quitan.has(r)) quitan.set(r, '')
  const enOrden = (t: number) => an.ordenes.some(x => t >= x.desde - 2000 && t <= x.hasta + 2000)
  for (const c of cambios.slice(0, TOPE)) {
    const r = norm(c.ruta)
    if (c.quitado || suyos.has(r) || ajenos.has(r) || fuera(r)) continue
    try {
      const st = await $.fs.stat(c.ruta)
      if (st.kind === 'file' && st.mtimeMs >= inicio) suyos.set(r, { ruta: c.ruta, cuando: st.mtimeMs, con: enOrden(st.mtimeMs) ? 'orden' : 'repo' })
    } catch {
      // se acaba de quitar
    }
  }
  const commits = new Map<string, Rastro['commits'][number]>()
  for (const x of an.ordenes) {
    if (!HACE_COMMIT.test(x.texto) || x.texto.includes('--dry-run')) continue
    const dir = carpetaGit(x)
    // (git apunta la hora sin decimales)
    const desde = Math.max(x.desde, inicio)
    const s = await git($, dir, ['log', '--all', `--since=${iso(desde - 2000)}`, `--until=${iso(x.hasta + 2000)}`, '--format=%H%x09%ct%x09%s'])
    if (!s?.trim()) continue
    const repo = (await raizDe($, dir)) ?? dir
    for (const l of s.split(/\r?\n/).filter(Boolean)) {
      const [hash = '', cuando = '', ...titulo] = l.split('\t')
      if (hash && Number(cuando) * 1000 + 999 >= desde) commits.set(hash, { repo, hash, titulo: titulo.join(' ') })
    }
  }
  return {
    cwd: o.cwd,
    tocados: [...suyos.values()].sort((a, b) => b.cuando - a.cuando).slice(0, TOPE),
    quitados: [...quitan].filter(([r]) => !fuera(r) && !ajenos.has(r)).map(([ruta, orden]) => ({ ruta, orden: orden.slice(0, 200), ...(deGit.has(ruta) ? { deGit: true } : {}) })),
    commits: [...commits.values()],
    preguntas: an.abiertas.map(a => ({ titulo: a.titulo, despues: a.despues })),
    marcha: o.marcha.filter(t => !t.fin).map(t => ({ que: t.que, desde: t.desde, ...(t.orden ? { orden: t.orden } : {}) })),
    pasos: o.pasos,
  }
}
