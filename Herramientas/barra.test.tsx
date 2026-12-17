// La barra de encima del mensaje (el mod «barra»): sus carpetas, lo que hace cada botón y su archivo, que se lee sin recargar nada.
// Va en la raíz de una copia del mod, con `claude plugin test <esa copia>`
import { expect, mock, test } from 'claude-code/testing'

const AHORA = new Date(2026, 11, 17, 20, 0, 0).getTime()
const CLAUDE = 'C:/Users/prueba/.claude'
const norma = (r: unknown) => String(r).replace(/\\/g, '/').replace(/\/$/, '')
const BOTONES = {
  fuera: ['panel', 'sesion'],
  carpetas: [
    { k: 'medios', nombre: 'Medios', icono: 'disco', botones: ['fotos', 'no-existe', 'musica'] },
    { k: 'pc', nombre: 'PC', icono: '💻', botones: ['recargar'] },
  ],
  botones: {
    panel: { nombre: 'Mi panel', icono: '🧪', abre: '~/mis cosas/Panel.cmd' },
    sesion: { nombre: 'Abrir sesión', icono: 'disco', texto: 'Ábreme una sesión para: ' },
    fotos: { nombre: 'Fotos', icono: '📷', texto: 'Usa la skill Fotos: ' },
    musica: { nombre: 'Música', icono: 'disco', texto: 'Usa la skill Música.' },
    recargar: { nombre: 'Mods', icono: 'disco', recarga: true },
  },
  iconos: { disco: { filas: ['##', '#w'], pal: { '#': '#123456', w: '#ffffff' } } },
}

// el motor, de mentira: los archivos, la caja y lo que sale de ella
function monta(on: any, archivos: Record<string, unknown>) {
  const reloj = mock.clock(on, { now: AHORA })
  mock.env(on, { USERPROFILE: 'C:\\Users\\prueba' })
  const fs = new Map<string, { text: string; mtimeMs: number }>()
  const pon = (ruta: string, x: unknown, mtimeMs = 1) => fs.set(ruta, { text: typeof x === 'string' ? x : JSON.stringify(x), mtimeMs })
  for (const [k, v] of Object.entries(archivos)) pon(k, v)
  const hecho = { caja: { text: '', cursor: 0 }, puesto: [] as string[], mandado: [] as [string, string][], avisos: [] as string[], copiado: [] as string[], ordenes: [] as string[] }
  on('fs.stat', (_: any, e: any) => {
    const f = fs.get(norma(e.path))
    if (!f) throw new Error('no está')
    return { value: { mtimeMs: f.mtimeMs, size: f.text.length, kind: 'file' } } as any
  })
  on('fs.read', (_: any, e: any) => {
    const f = fs.get(norma(e.path)) ?? (norma(e.path).endsWith('/barra/botones.json') && !norma(e.path).startsWith(CLAUDE) ? { text: JSON.stringify(BOTONES) } : undefined)
    if (!f) throw new Error('no está')
    return { value: f.text } as any
  })
  on('fs.write', (_: any, e: any) => {
    pon(norma(e.path), String(e.text), 5)
    return { value: undefined } as any
  })
  on('fs.list', (_: any, e: any) => {
    const dir = `${norma(e.path)}/`
    return { value: [...fs.keys()].filter(k => k.startsWith(dir) && !k.slice(dir.length).includes('/')).map(k => ({ name: k.slice(dir.length), kind: 'file' })) } as any
  })
  on('session.id', () => ({ value: 'yo000000-0000-4000-8000-000000000000' }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('session.send', (_: any, e: any) => {
    hecho.mandado.push([e.to?.sessionId ?? e.to, e.text])
    return { isDelivered: true } as any
  })
  on('prompt.read', () => ({ value: hecho.caja }) as any)
  on('prompt.fill', (_: any, e: any) => {
    hecho.puesto.push(`${e.mode}:${e.text}`)
    return { isFilled: true, text: e.text, cursor: e.text.length } as any
  })
  on('process.run', (_: any, e: any) => {
    hecho.ordenes.push(e.argv[e.argv.length - 1])
    return { value: { exitCode: 0, stdout: '', stderr: '' } } as any
  })
  on('ui.toast', (_: any, e: any) => {
    hecho.avisos.push(e.text)
    return { value: undefined } as any
  })
  on('ui.copy', (_: any, e: any) => {
    hecho.copiado.push(e.text)
    return { value: undefined } as any
  })
  on('ui.invalidate', () => ({ value: undefined }) as any)
  return { reloj, pon, fs, hecho }
}
const abreBarra = async ($: any, surface = 'desktop', bodyColumns = 90) => {
  const ui: any = await $.ui.mount({
    plugin: 'barra', surface, component: 'AbovePrompt',
    props: { hasSurvey: false, isWorking: false, maxRows: 12, bodyColumns, scroll: { offset: 0, bodyRows: 9 }, view: {} },
  } as any)
  const claves = async () => [...JSON.stringify(await ui.drawn()).matchAll(/"key":"(ba-[a-z0-9-]+)"/g)].map(m => m[1] as string).filter(k => !/-(k|caja|iconos|menu)$/.test(k))
  return { ui, claves }
}

test('La barra: las carpetas se abren de una en una y cada botón escribe en la caja', async ($, on) => {
  const { reloj, hecho } = monta(on, { [`${CLAUDE}/barra/botones.json`]: BOTONES })
  await $.session.start({ cwd: 'C:\\x', reason: 'startup' } as any)
  const { ui, claves } = await abreBarra($)
  expect(await claves()).toEqual(['ba-panel', 'ba-sesion', 'ba-medios', 'ba-pc'])
  // una carpeta despliega los suyos (el que no existe, no sale); otra la cambia, y la misma, otra vez, la cierra
  await ui.press({ key: 'ba-medios' })
  await reloj.settle()
  expect((await claves()).slice(4)).toEqual(['ba-op-fotos', 'ba-op-musica'])
  // (el dibujo, para la vista previa: Herramientas/vista.cjs)
  console.log(`ARBOL:barra:${JSON.stringify(await ui.drawn())}`)
  await ui.press({ key: 'ba-pc' })
  await reloj.settle()
  expect((await claves()).slice(4)).toEqual(['ba-op-recargar'])
  await ui.press({ key: 'ba-pc' })
  await reloj.settle()
  expect((await claves()).length).toBe(4)
  // el texto va donde esté el cursor, con un espacio si quedaría pegado, sin borrar lo escrito ni mandarlo, y cierra la carpeta
  hecho.caja = { text: 'mira estoluego', cursor: 9 }
  await ui.press({ key: 'ba-medios' })
  await reloj.settle()
  await ui.press({ key: 'ba-op-musica' })
  await reloj.settle()
  expect([hecho.puesto, (await claves()).length]).toEqual([['insert: Usa la skill Música. '], 4])
  // el icono, en píxeles de su color o, si no es uno de los suyos, el emoji tal cual
  const dibujada = JSON.stringify(await ui.drawn())
  expect([dibujada.includes('#123456'), dibujada.includes('>🧪</text>')]).toEqual([true, true])
  // y el que abre algo, como con doble clic, con ~ como tu carpeta (sin `muestra`, la barra no dice nada en medio)
  expect(dibujada).not.toContain('ba-muestra')
  await ui.press({ key: 'ba-panel' })
  await reloj.settle()
  expect(hecho.ordenes[0]).toContain("$r = 'C:\\Users\\prueba\\mis cosas\\Panel.cmd'")
  await ui.unmount()
})

test('La barra: los botones, de su archivo, al momento', async ($, on) => {
  const RUTA = `${CLAUDE}/barra/botones.json`
  const { reloj, pon, fs, hecho } = monta(on, {})
  // la primera vez, sin archivo, el ejemplo del mod, en tu carpeta
  await $.session.start({ cwd: 'C:\\x', reason: 'startup' } as any)
  expect(JSON.parse(fs.get(RUTA)?.text ?? '{}').fuera).toEqual(['panel', 'sesion'])
  const { ui, claves } = await abreBarra($)
  expect((await claves()).length).toBe(4)
  // uno nuevo, sin recargar, y que es de ejemplo, que al pulsarlo abre el archivo
  pon(RUTA, { ...BOTONES, fuera: ['panel', 'sesion', 'fotos'], muestra: 'Muestra: pon los tuyos' }, 10)
  await reloj.advance(3000)
  await reloj.settle()
  expect(await claves()).toContain('ba-fotos')
  expect(JSON.stringify(await ui.drawn())).toContain('Muestra: pon los tuyos')
  await ui.press({ key: 'ba-muestra' })
  await reloj.settle()
  expect(hecho.ordenes[0]).toContain("$r = 'C:\\Users\\prueba\\.claude\\barra\\botones.json'")
  // a medio escribir o con un error, sigue como estaba y lo dice una vez
  pon(RUTA, '{ "fuera": [', 20)
  await reloj.advance(9000)
  await reloj.settle()
  expect([(await claves()).includes('ba-fotos'), hecho.avisos.filter(x => x.includes('tiene un error')).length]).toEqual([true, 1])
  // bien escrito pero mal puesto, igual: dice qué falla, con el nombre del botón
  pon(RUTA, { ...BOTONES, botones: { ...BOTONES.botones, fotos: { nombre: 'Fotos', icono: '📷', txt: 'x' } } }, 24)
  await reloj.advance(3000)
  await reloj.settle()
  expect([(await claves()).includes('ba-fotos'), hecho.avisos.at(-1)]).toEqual([true, expect.stringContaining('el botón «fotos» no dice qué hace')])
  pon(RUTA, { ...BOTONES, iconos: { disco: { filas: '##', pal: {} } } }, 26)
  await reloj.advance(3000)
  await reloj.settle()
  expect(hecho.avisos.at(-1)).toContain('el icono «disco»')
  // y al arreglarlo, lo nuevo, también si el editor le pone su marca invisible delante
  pon(RUTA, `\uFEFF${JSON.stringify(BOTONES)}`, 30)
  await reloj.advance(3000)
  await reloj.settle()
  expect(await claves()).not.toContain('ba-fotos')
  await ui.unmount()
})

test('La barra en la terminal, que no pinta dibujos: cada botón, con su nombre', async ($, on) => {
  const { reloj, hecho } = monta(on, { [`${CLAUDE}/barra/botones.json`]: { ...BOTONES, muestra: 'Muestra: pon los tuyos' } })
  await $.session.start({ cwd: 'C:\\x', reason: 'startup' } as any)
  const { ui } = await abreBarra($, 'terminal', 100)
  const nombres = async () => ((await ui.findAll({ type: 'Button' })) as { text: string }[]).map(x => x.text.trim())
  expect(await nombres()).toEqual(['Mi panel', 'Abrir sesión', 'Medios', 'PC'])
  await ui.press({ key: 'ba-medios' })
  await reloj.settle()
  expect((await nombres()).slice(4)).toEqual(['Fotos', 'Música'])
  await ui.press({ key: 'ba-op-fotos' })
  await reloj.settle()
  expect(hecho.puesto).toEqual(['insert:Usa la skill Fotos: '])
  await ui.unmount()
})

test('La barra: «Mods» deja la recarga escrita aquí y la pide a las demás que la entienden', async ($, on) => {
  const ficha = (id: string, o = {}) => ({ [`${CLAUDE}/d-137/${id}.json`]: { id, latido: AHORA - 1000, recarga: 2, ...o } })
  const { reloj, hecho } = monta(on, {
    [`${CLAUDE}/barra/botones.json`]: BOTONES,
    ...ficha('aaaaaaaa-0000-4000-8000-000000000001'), ...ficha('yo000000-0000-4000-8000-000000000000'),
    // una con el mod de antes, que le pasaría el mensaje a Claude; una cerrada; y una que ya no late
    ...ficha('aaaaaaaa-0000-4000-8000-000000000002', { recarga: true }), ...ficha('aaaaaaaa-0000-4000-8000-000000000003', { cerrada: true }),
    ...ficha('aaaaaaaa-0000-4000-8000-000000000004', { latido: AHORA - 60000 }), [`${CLAUDE}/d-137/cuota.json`]: {},
  })
  await $.session.start({ cwd: 'C:\\x', reason: 'startup' } as any)
  const { ui } = await abreBarra($)
  const mods = async () => {
    await ui.press({ key: 'ba-pc' })
    await reloj.settle()
    await ui.press({ key: 'ba-op-recargar' })
    await reloj.settle()
  }
  await mods()
  expect(hecho.mandado).toEqual([['aaaaaaaa-0000-4000-8000-000000000001', 'D-137 · recarga el mod']])
  expect([hecho.puesto, hecho.copiado]).toEqual([['replace:/reload-plugins'], []])
  // con algo a medias en la caja, no lo pisa: lo copia
  hecho.caja = { text: 'a medias', cursor: 8 }
  await mods()
  expect([hecho.puesto.length, hecho.copiado]).toEqual([1, ['/reload-plugins']])
  await ui.unmount()
})
