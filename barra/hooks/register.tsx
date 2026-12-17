// La barra de encima del mensaje: a la izquierda, los botones que se ven siempre; a la derecha, las carpetas, que despliegan debajo los
// suyos. Cuáles son, qué hace cada uno y sus iconos están en botones.json (types/index.d.ts dice cómo es), que se mira cada tres segundos:
// añadir, quitar o mover un botón se ve en todas las sesiones sin tocar el mod ni recargarlas
import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Botones, Carpeta } from '../types'
import { etiqueta, nota, suelto } from './dibujo'
import type { El, Icono } from './dibujo'

const botones = atom({ plugin: 'barra', key: 'botones' } as const, { fuera: [], carpetas: [], botones: {}, iconos: {} } as Botones)
const abierta = atom({ plugin: 'barra', key: 'abierta' } as const, null as string | null)

// El panel de las sesiones que va con esta barra: su carpeta, en ~/.claude, y lo que entiende cuando «Mods» pide la recarga a las demás
const PANEL = 'd-137'

// ---- El archivo de los botones: el que se diga al instalarla o, si no se dice, ~/.claude/barra/botones.json
let archivo = ''
async function claude($: any): Promise<string> {
  return `${String((await $.env.get('USERPROFILE')) || (await $.env.get('HOME')) || '').replace(/\\/g, '/')}/.claude`
}
// ~, al principio de una ruta, es tu carpeta de usuario
async function entera($: any, ruta: string): Promise<string> {
  return ruta.replace(/^~(?=[\\/])/, (await claude($)).replace(/\/\.claude$/, ''))
}
async function rutaBotones($: any): Promise<string> {
  return entera($, archivo || '~/.claude/barra/botones.json')
}
// La primera vez, sin archivo, el ejemplo que trae el mod: en tu carpeta, para que al actualizar el mod no se pierda lo tuyo
async function estrena($: any) {
  const ruta = await rutaBotones($)
  try {
    await $.fs.stat(ruta)
  } catch {
    await $.fs.write(ruta, await $.fs.read(`${$.plugin.root}/botones.json`)).catch(() => undefined)
  }
}
// Lo que hay en el archivo, si está bien puesto; si no, lo primero que falla, dicho para quien lo edita a mano
function revisa(b: Partial<Botones>): Botones {
  const lista = (x: unknown): x is string[] => Array.isArray(x) && x.every(y => typeof y === 'string')
  const r: Botones = { fuera: b.fuera ?? [], carpetas: b.carpetas ?? [], botones: b.botones ?? {}, iconos: b.iconos ?? {}, muestra: b.muestra }
  if (!lista(r.fuera)) throw new Error('«fuera» tiene que ser una lista de botones')
  if (!Array.isArray(r.carpetas)) throw new Error('«carpetas» tiene que ser una lista')
  for (const c of r.carpetas) if (!c?.k || !c.nombre || !c.icono || !lista(c.botones)) throw new Error(`a la carpeta «${c?.nombre ?? c?.k ?? '?'}» le falta su k, su nombre, su icono o sus botones`)
  for (const [k, x] of Object.entries(r.botones) as [string, any][]) {
    if (!x?.nombre || !x.icono) throw new Error(`al botón «${k}» le falta su nombre o su icono`)
    if (typeof x.texto !== 'string' && typeof x.abre !== 'string' && x.recarga !== true) throw new Error(`el botón «${k}» no dice qué hace: texto, abre o recarga`)
  }
  for (const [k, d] of Object.entries(r.iconos)) if (!lista(d?.filas) || !d.filas.length || !d.pal) throw new Error(`el icono «${k}» no tiene bien sus filas o su paleta`)
  return r
}
let leido = 0
async function lee($: any) {
  const ruta = await rutaBotones($)
  let cuando = 0
  try {
    cuando = (await $.fs.stat(ruta)).mtimeMs
    if (cuando === leido) return
    // (hay editores que le ponen una marca invisible delante, y JSON no la entiende)
    const b = revisa(JSON.parse(String(await $.fs.read(ruta)).replace(/^\uFEFF/, '')))
    leido = cuando
    await update($, botones, () => b)
  } catch (e) {
    // no está, o tiene un error: se queda lo que había y, si es un error, se dice una vez
    if (cuando) {
      leido = cuando
      avisa($, `${ruta} tiene un error y la barra sigue como estaba: ${String((e as Error)?.message ?? e).slice(0, 160)}`)
    }
  }
}

// ---- Lo que hacen
function avisa($: any, texto: string) {
  Promise.resolve().then(() => $.ui.toast(texto)).catch(() => undefined)
}
async function copia($: any, text: string, surface?: string) {
  try {
    await $.ui.copy({ text, surface })
    avisa($, `No se ha podido escribir en la caja: lo tienes copiado`)
  } catch {
    avisa($, 'No se ha podido escribir en la caja ni copiarlo')
  }
}
// En la caja, donde esté el cursor, sin borrar lo escrito y con un espacio a cada lado si quedaría pegado a otra palabra; no lo manda
async function escribe($: any, texto: string, surface?: string) {
  try {
    const caja = await $.prompt.read()
    const [antes, despues] = [caja.text.slice(0, caja.cursor), caja.text.slice(caja.cursor)]
    const text = `${antes && !/\s$/.test(antes) ? ' ' : ''}${texto}${despues && !/^\s/.test(despues) && !/\s$/.test(texto) ? ' ' : ''}`
    if ((await $.prompt.fill({ text, mode: 'insert' }))?.isFilled !== false) return
  } catch {
    // sin caja: se copia
  }
  await copia($, texto, surface)
}
// Como con doble clic: un .cmd se ejecuta y un documento se abre en su programa
async function abre($: any, ruta: string, nombre: string) {
  avisa($, `Abriendo «${nombre}»…`)
  const r = (await entera($, ruta)).replace(/\//g, '\\').replace(/'/g, "''")
  try {
    const x = await $.process.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command',
      `$r = '${r}'; if (-not (Test-Path -LiteralPath $r)) { exit 3 }; Start-Process explorer.exe -ArgumentList ('"' + $r + '"')`])
    if (x.exitCode) avisa($, x.exitCode === 3 ? `No está: ${ruta}` : `No se pudo abrir ${ruta}`)
  } catch {
    avisa($, `No se pudo abrir ${ruta}`)
  }
}
// /reload-plugins, escrito en la caja para mandarlo con Enter: un mod no puede lanzarlo. Con el panel de las sesiones, también en las demás que
// haya abiertas: su mod entiende esa marca y lo deja en su caja (las que aún tienen uno de antes, sin el 2 en su ficha, no:
// les llegaría a Claude como un mensaje). Si tienes algo escrito, no lo pisa: se copia
const RECARGAR = '/reload-plugins'
async function recarga($: any, surface?: string) {
  const yo = await $.session.id()
  const ahora = await $.clock.now()
  const dir = `${await claude($)}/${PANEL}`
  const fichas = ((await $.fs.list(dir).catch(() => [])) as { name: string }[]).map(f => f.name).filter(n => /^[0-9a-f-]{36}\.json$/.test(n) && n !== `${yo}.json`)
  for (const f of fichas) {
    try {
      const x = JSON.parse(await $.fs.read(`${dir}/${f}`)) as { id: string; latido?: number; recarga?: unknown; cerrada?: boolean }
      if (x.recarga === 2 && !x.cerrada && ahora - (x.latido ?? 0) < 30000) await $.session.send({ to: { sessionId: x.id }, text: `${PANEL.toUpperCase()} · recarga el mod` })
    } catch {
      // esa, a mano
    }
  }
  const caja = await $.prompt.read().catch(() => ({ text: '', cursor: 0 }))
  if ((!caja.text.trim() || caja.text.trim() === RECARGAR) && (await $.prompt.fill({ text: RECARGAR, mode: 'replace' }).catch(() => null))?.isFilled) return
  await copia($, RECARGAR, surface)
}

export const register: Register = (on, options) => {
  archivo = String(options?.archivo ?? '').trim().replace(/\\/g, '/')
  on('session.start', async ($, e, next) => {
    await estrena($)
    await lee($)
    $.clock.every(3000, () => {
      void lee($)
    })
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const b = await read($, botones)
    if (e.props.hasSurvey || !(b.fuera.length + b.carpetas.length)) return next(e)
    const { Box, Button, Svg } = $.ui.resolve(e) as El
    // (la terminal no pinta dibujos, y en su sitio deja un hueco: ahí, cada botón con su nombre)
    const el: El = { Box, Button, Svg: e.surface === 'terminal' ? undefined : Svg }
    const cual = await read($, abierta)
    const icono = (n: string): Icono => b.iconos[n] ?? n
    const pulsa = (k: string, surface?: string) => {
      const x = b.botones[k]
      void update($, abierta, () => null)
      if (!x) return
      if ('abre' in x) void abre($, x.abre, x.nombre)
      else if ('recarga' in x) void recarga($, surface)
      else void escribe($, x.texto, surface)
    }
    // (otra vez en la misma carpeta, la cierra; la abierta, con un fondo suave)
    const despliega = (c: Carpeta) => {
      void update($, abierta, m => (m === c.k ? null : c.k))
    }
    const caja = (k: string, n: string, nombre: string, alPulsar: (ev?: any) => void) => (
      <Box key={`ba-${k}-caja`} paddingX="xs" backgroundColor={cual === k ? '#ffffff1f' : undefined}>{suelto(el, `ba-${k}`, icono(n), nombre, alPulsar)}</Box>
    )
    const c = b.carpetas.find(x => x.k === cual)
    return (
      <Box flexDirection="column" gap="xs">
        {/* (si no caben todos en una fila, en una ventana estrecha o con sus nombres en la terminal, siguen en la de debajo) */}
        <Box key="ba-iconos" flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="sm" rowGap="xs">
          {b.fuera.map(k => { const x = b.botones[k]; return x ? caja(k, x.icono, x.nombre, (ev?: any) => pulsa(k, ev?.surface)) : null })}
          <Box flexGrow={1} flexDirection="row" justifyContent="center">
            {b.muestra && (e.props.bodyColumns ?? 99) >= (el.Svg ? 82 : 130) ? nota(el, 'ba-muestra', b.muestra, () => void rutaBotones($).then(r => abre($, r, 'tus botones'))) : null}
          </Box>
          {b.carpetas.map(x => caja(x.k, x.icono, x.nombre, () => despliega(x)))}
        </Box>
        {c ? (
          <Box key="ba-menu" flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="xs" rowGap="xs">
            {c.botones.map(k => { const x = b.botones[k]; return x ? etiqueta(el, `ba-op-${k}`, icono(x.icono), x.nombre, (ev?: any) => pulsa(k, ev?.surface)) : null })}
          </Box>
        ) : null}
      </Box>
    )
  })
}
