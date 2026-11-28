// La pestaña Cuota, la cuota y el día (confirmada en la iteración 9; antes «Cuota y día»): la ficha con la pistola de
// portales y sus filas Semana, Hoy y 5 h, plegable (desplegada, la semana día a día); lo de cada sesión; cuándo lo
// usas, por horas; y el día, lo que hizo cada sesión. Por defecto, todo plegado
import type { RenderElement } from 'claude-code'

import type { Cuota, Ficha } from '../types'
import {
  deEstaSemana, detalleHora, gastadoDesde, horasDe, porSesion, puntosPorDolar, ritmo, semanaDiaADia, usoDia, ventanaSemana,
} from './calculos'
import type { FilaHoras, ModoHoras } from './calculos'
import type { Acciones, Datos, El } from './comun'
import {
  AMARILLO, cabecera, CIAN, COLOR_ESTA, corto, diaCorto, diaDicho, dibujo, dibujoLleno, dolares, esEsta, ficha, figuraEn, hora, ico, millones,
  mini, pct, pct0, plural, tarjeta, VERDE,
} from './comun'
import { fijaDe } from './dibujos'
import { diaDe } from './fichas'
import { ALTO_HORAS, barrasCasillaSvg, cuadroTrazos, dosBarrasSvg, ejeHorasSvg, escalaHorasSvg, filaHorasSvg, rayaMedia, semanaSvg } from './graficas'
import { barra, boton, filtro, separador, T, toque, zonaMapa } from './kit'
import { MARTYS } from './martys'
import { RESERVA } from './personajes'

const colorDe = (tag: string) => (MARTYS.find(m => m.tag === tag) ?? RESERVA.find(m => m.tag === tag))?.camiseta ?? '#9a9a96'
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
// Las unidades de «Por sesión», que alterna el botón de su cabecera: el % de la semana (por defecto), los millones de
// tokens y los dólares a precio de la API (28-oct)
const UNIDADES: Record<string, { texto: string; siguiente: string }> = {
  pct: { texto: '%', siguiente: 'tok' }, tok: { texto: 'Tokens', siguiente: 'usd' }, usd: { texto: 'USD', siguiente: 'pct' },
}

export function pestanaPortales(el: El, d: Datos, a: Acciones): RenderElement[] {
  const { Box, Text } = el
  const todas = [d.yo, ...d.otras].filter((f): f is Ficha => f !== null)
  const hoy = diaDe(d.ahora)
  const g = d.global
  // La semana de la cuota, aunque esta sesión no sepa cuándo se renueva: la de las demás o, si nadie lo sabe, desde el
  // lunes a las 0:00 (calculos.ts); y su %, el de esta sesión o el de todas, si es de esta semana
  const vent = ventanaSemana(d.cuota, g, d.ahora)
  const mia = deEstaSemana(d.cuota.semana, vent.fin)
  const deTodas = deEstaSemana(g.ultimo, vent.fin)
  const semana = Math.max(mia ?? 0, deTodas ?? 0)
  const haySemana = typeof mia === 'number' || typeof deTodas === 'number'
  const usoHoy = usoDia(g, hoy)
  const cinco = d.cuota.horas?.pct
  const cuotaV: Cuota = { ...d.cuota, semana: { pct: semana, resetsAt: new Date(vent.fin).toISOString() } }
  const va = haySemana ? ritmo(cuotaV, d.ahora) : null
  const ancho = Math.max(240, Math.min(560, Math.round((d.cols - 8) * 7.2)))
  const desde = `el ${DIAS[new Date(vent.inicio).getDay()] ?? ''} a las ${hora(vent.inicio)}`

  // La ficha, con su semana día a día al desplegarla; la media de cada día, de la de antes que se elija con sus tres
  // botones: el mes (4 semanas), el trimestre (13) o el año (52) (28-nov: «3 botones con opciones mes, trimestre y año»)
  const abiertoF = d.ui.abiertos.ficha === true
  const MEDIAS: [string, string, number, string][] = [
    ['mes', 'Mes', 4, 'del último mes'], ['trimestre', 'Trimestre', 13, 'del último trimestre'], ['ano', 'Año', 52, 'del último año'],
  ]
  const media = MEDIAS.find(m => m[0] === d.ui.semanaMedia) ?? (MEDIAS[0] as [string, string, number, string])
  const cabeza = ficha(el, {
    key: 'ficha',
    dibujo: figuraEn(el, fijaDe('pistola'), 'La pistola de portales'),
    titulo: { quien: 'Cuota y día', estado: va === null ? (haySemana ? pct0(semana) : 'sin datos') : va >= 0 ? `sobra ${pct(va)}` : `falta ${pct(-va)}`,
      color: va === null ? 'inactive' : va >= 0 ? 'success' : 'error' },
    plegable: { clave: 'ficha', abierto: abiertoF, a },
    nombre: haySemana ? `${pct0(semana)} de la semana` : 'La cuota llega con la primera respuesta de Claude',
    cols: d.cols,
    filas: [
      // con un decimal, como «Hoy»; Claude Code lo da en enteros: «98,0 %»
      { etiqueta: 'Semana', frac: semana / 100, valor: haySemana ? pct(semana) : '—', color: CIAN },
      { etiqueta: 'Hoy', frac: (usoHoy ?? 0) / (100 / 7), valor: pct(usoHoy), color: AMARILLO },
      { etiqueta: '5 h', frac: (cinco ?? 0) / 100, valor: typeof cinco === 'number' ? pct0(cinco) : '—', color: VERDE },
    ],
    debajo: abiertoF ? (
      <Box key="semana" flexDirection="column" gap="sm">
        {separador(el, 'sem-l1')}
        <Box flexDirection="row" alignItems="center" gap="xs" flexWrap="wrap">
          {ico(el, 'grafica', T.t3, 13)}
          <Text size="caption" weight="semibold" color={T.t3}>La semana, día a día</Text>
          <Box flexGrow={1} />
          <Box key="sem-medias" flexDirection="row" gap="xs">
            {MEDIAS.map(([k, texto]) =>
              filtro(el, `sem-${k}`, { texto, activo: media[0] === k, color: media[0] === k ? T.acento : undefined }, () => a.ui('semanaMedia', k)))}
          </Box>
        </Box>
        {dibujo(el, semanaSvg(semanaDiaADia(g, cuotaV, d.ahora, media[2]), ancho), ancho, 140, 'La semana, día a día')}
        {separador(el, 'sem-l2')}
        <Box key="sem-ley" flexDirection="row" flexWrap="wrap" columnGap="md" rowGap="xs">
          <Box flexDirection="row" alignItems="center" gap="xs">
            {dibujo(el, rayaMedia(), 14, 10, 'la raya de tu media')}
            {/* de qué es la media, la que diga su botón (28-nov: «la media entiendo que es histórica») */}
            <Text size="caption" color={T.t3}>{`tu media de ese día, ${media[3]}`}</Text>
          </Box>
          <Box flexDirection="row" alignItems="center" gap="xs">
            {dibujo(el, cuadroTrazos(), 11, 11, 'el cuadro a trazos')}
            <Text size="caption" color={T.t3}>lo que tocaría para acabar cerca del 100 %</Text>
          </Box>
        </Box>
      </Box>
    ) : null,
  })

  // Por sesión: lo de hoy (plegado) o lo de la semana y hoy (desplegado), solo de las que han gastado algo desde que se
  // renovó la semana, en la unidad que diga el botón de la cabecera. Desde el 28-nov («al abrir por sesión que se
  // ordene por semanal y no el diario»), desplegado, por lo de la semana; plegado, por lo de hoy; una fila por sesión de la
  // app (calculos.ts, porSesion), con su rótulo y nada más («solo el código de nombre»); plegado,
  // solo las que han gastado hoy (las demás, en una línea), y las cerradas, en gris
  const k = puntosPorDolar(g, d.registros, d.ahora)
  const abiertoS = d.ui.abiertos.porSesion === true
  const unidad = UNIDADES[d.ui.unidad] ? d.ui.unidad : 'pct'
  // el % sale de los dólares; las barras, de los dólares o de los tokens (las proporciones del % son las de los dólares)
  const enUnidad = (usd: number, tok: number) => (unidad === 'tok' ? tok : unidad === 'usd' ? usd : k === null ? null : usd * k)
  const base = (usd: number, tok: number) => (unidad === 'tok' ? tok : usd)
  const cifra = (n: number | null) => (unidad === 'tok' ? millones(n) : unidad === 'usd' ? dolares(n) : pct(n))
  const todasFilas = porSesion(d.registros, todas, vent.inicio, d.ahora, d.claves ?? {})
    .sort((x, y) => (abiertoS ? base(y.usdSemana, y.tokSemana) - base(x.usdSemana, x.tokSemana) || base(y.usdHoy, y.tokHoy) - base(x.usdHoy, x.tokHoy)
      : base(y.usdHoy, y.tokHoy) - base(x.usdHoy, x.tokHoy) || base(y.usdSemana, y.tokSemana) - base(x.usdSemana, x.tokSemana)))
  const soloHoy = !abiertoS
  const filas = soloHoy ? todasFilas.filter(x => x.usdHoy > 0 || x.tokHoy > 0) : todasFilas
  const sinHoy = todasFilas.length - filas.length
  // la de este panel, en cian (28-nov); las cerradas, en gris
  const tinta = (x: { id: string; viva: boolean }) => (esEsta(d, x.id) ? COLOR_ESTA : x.viva ? T.t1 : T.t3)
  const maxHoy = Math.max(1e-9, ...filas.map(x => base(x.usdHoy, x.tokHoy)))
  const totalSemana = Math.max(1e-9, todasFilas.reduce((s, x) => s + base(x.usdSemana, x.tokSemana), 0))
  // la barra de cada sesión, plegada, algo más ancha que su hueco (lo que deja la fila sin el Marty, el nombre, la cifra
  // y el margen): el escritorio la encoge justo hasta llenarlo, y así poco, sus puntas redondas casi no se deforman
  const anchoBarra = Math.max(80, Math.round(d.cols * 7.9 - 170))
  // donde empiezan esas barras (el Marty, 16 px, y el nombre, 8 columnas, con sus huecos): ahí empieza también la
  // rejilla de «Cuándo lo usas» (28-oct)
  const sangria = 16 + 11 + 8 * 7.9 + 11
  // la cabecera dice lo de la semana y lo de hoy, plegada o no (it-11, r21: «Sem. x % · Día y %»); en tokens o en
  // dólares, lo de las sesiones de este PC: la semana, desde que se renovó, y el día, entero
  const cero = new Date(d.ahora)
  cero.setHours(0, 0, 0, 0)
  const suma = (fn: (usd: number, tok: number) => number | null, desdeT: number) => fn(
    d.registros.reduce((s, r) => s + gastadoDesde(r, 'usd', desdeT), 0), d.registros.reduce((s, r) => s + gastadoDesde(r, 'tok', desdeT), 0))
  const totales = unidad === 'pct'
    ? `Sem. ${haySemana ? pct0(semana) : '—'} · Día ${pct(usoHoy)}`
    : `Sem. ${cifra(suma(enUnidad, vent.inicio))} · Día ${cifra(suma(enUnidad, cero.getTime()))}`
  const porSes = tarjeta(el, 'porsesion', [
    cabecera(el, {
      key: 'ps-cab', icono: 'grafica', titulo: abiertoS ? 'Por sesión · semana y hoy' : 'Por sesión · hoy',
      derecha: (
        <Box key="ps-der" flexDirection="row" alignItems="center" gap="xs">
          <Text key="ps-tot" size="caption" color={T.t3}>{totales}</Text>
          {filtro(el, 'ps-unidad', { texto: UNIDADES[unidad]?.texto ?? '%', activo: true, color: T.acento },
            () => a.ui('unidad', UNIDADES[unidad]?.siguiente ?? 'pct'))}
        </Box>
      ),
      plegable: { clave: 'porSesion', abierto: abiertoS, a },
    }),
    ...(!todasFilas.length ? [
      <Text key="ps-nada" size="footnote" color={T.t3} wrap="wrap">
        {`Ninguna sesión ha gastado nada desde que se renovó la semana, ${desde}.`}
      </Text>,
    ] : abiertoS ? [
      ...filas.flatMap((x, i) => {
        const sem = enUnidad(x.usdSemana, x.tokSemana)
        const dia = enUnidad(x.usdHoy, x.tokHoy)
        return [i ? separador(el, `ps-l-${x.id}`) : null, (
          <Box key={`ps-${x.id}`} flexDirection="column" gap="xs">
            <Box flexDirection="row" alignItems="center" gap="sm">
              {mini(el, x.tag, 16)}
              <Box flexShrink={1} minWidth={0}><Text size="footnote" weight="bold" color={tinta(x)} wrap="truncate-end">{corto(x.rotulo, 22)}</Text></Box>
              <Box flexGrow={1} />
              <Text size="caption" color={T.t3}>semana <Text weight="bold" color={T.t1}>{cifra(sem)}</Text> · hoy <Text weight="bold" color={T.t1}>{cifra(dia)}</Text></Text>
            </Box>
            {/* la barra, de borde a borde de la fila (28-oct: acababa unos 75 px antes) */}
            {dibujoLleno(el, dosBarrasSvg(base(x.usdSemana, x.tokSemana) / totalSemana, base(x.usdHoy, x.tokHoy) / totalSemana,
              colorDe(x.tag), Math.round(d.cols * 7.9)), 14, `${x.rotulo}: ${cifra(sem)} en la semana y ${cifra(dia)} hoy`)}
          </Box>
        )]
      }),
      separador(el, 'ps-l-ley'),
      <Text key="ps-ley" size="caption" color={T.t3} wrap="wrap">
        {`La semana empezó ${desde}. La barra entera es lo gastado desde entonces; cada sesión, su parte, y debajo, lo de hoy. En gris, las ya cerradas.`}
      </Text>,
    ] : [
      ...filas.map(x => {
        const dia = enUnidad(x.usdHoy, x.tokHoy)
        // la barra llena el hueco hasta la cifra, y la cifra, a la derecha con el margen de la ficha de arriba, en su
        // misma línea (28-oct: la barra se quedaba en su ancho y las cifras no casaban con las de la ficha)
        return (
          <Box key={`ps-${x.id}`} flexDirection="row" alignItems="center" gap="sm" paddingRight="xl">
            {mini(el, x.tag, 16)}
            <Box width={8}><Text size="footnote" weight="bold" color={tinta(x)} wrap="truncate-end">{corto(x.rotulo, 9)}</Text></Box>
            <Box flexGrow={1} minWidth={0}>
              {dibujoLleno(el, barra(anchoBarra, base(x.usdHoy, x.tokHoy) / maxHoy, colorDe(x.tag), 8, T.pista, true), 8, `${x.rotulo}: ${cifra(dia)} hoy`)}
            </Box>
            <Box width={8} flexShrink={0} flexDirection="row" justifyContent="flex-end"><Text size="footnote" weight="bold" color={T.t1} tabular>{cifra(dia)}</Text></Box>
          </Box>
        )
      }),
      ...(!filas.length ? [<Text key="ps-hoy" size="footnote" color={T.t3}>Ninguna ha gastado nada hoy.</Text>] : []),
      ...(sinHoy > 0
        ? [<Text key="ps-mas" size="caption" color={T.t3}>{`Y ${sinHoy === 1 ? 'otra' : `${sinHoy} más`} esta semana, sin nada hoy: despliega para verlas.`}</Text>]
        : []),
    ]),
  ])

  // Cuándo lo usas: el mapa de las horas (28-oct), con tres modos (28-nov: «año, mes y semana»; antes, «Media» y «Esta
  // semana»): la media del último año, la del último mes o lo de esta semana; hoy, en los tres, lo de hoy
  const abiertoC = d.ui.abiertos.cuando === true
  const modo: ModoHoras = d.ui.cuandoModo === 'ano' ? 'ano' : d.ui.cuandoModo === 'mes' || d.ui.cuandoModo === 'media' ? 'mes' : 'semana'
  const hayHoras = Object.keys(g.horas).length > 0
  const cuando = tarjeta(el, 'cuando', [
    cabecera(el, {
      key: 'cu-cab', icono: 'calendario', titulo: 'Cuándo lo usas',
      derecha: (
        <Box key="cu-modo" flexDirection="row" gap="xs">
          {([['ano', 'Año'], ['mes', 'Mes'], ['semana', 'Semana']] as [ModoHoras, string][]).map(([k, texto]) =>
            filtro(el, `cu-${k}`, { texto, activo: modo === k, color: modo === k ? T.acento : undefined }, () => a.ui('cuandoModo', k)))}
        </Box>
      ),
      plegable: { clave: 'cuando', abierto: abiertoC, a },
    }),
    ...(hayHoras ? mapaHoras(el, d, a, abiertoC, modo)
      : [<Text key="cu-nada" size="footnote" color={T.t3} wrap="wrap">Se va llenando hora a hora desde hoy.</Text>]),
  ])

  return [cabeza, porSes, cuando, loHecho(el, d, a, todas)]
}

// El mapa de «Cuándo lo usas»: cada fila en su caja, con su nombre, sus 24 casillas (con su
// zona, que dice cuál se pulsa: mapa.tsx) y, a la derecha, en el hueco que quedaba, lo de ese día entero (o la media de un
// día); debajo, las horas y la escala, de menos a más, sin texto («sin texto fuera»). Al pulsar una casilla, su
// tarjeta, encima del mapa, en la esquina contraria a la casilla para no taparla: lo de esa hora y lo del día entero, en los
// tres modos. Se quita al pulsar fuera (lo de alrededor de las casillas, o cualquier otra cosa del panel: ui.press, en
// register.tsx) o la misma casilla, sin equis; otra casilla la cambia por la suya (28-nov: «se debería cerrar al
// clicar fuera, no al darle a la x, y permitirte clicar otro sin cerrar el actual»). Las cifras de la derecha, con el
// margen de las de la ficha y de «Por sesión» (28-nov: «alineados en la misma vertical»)
const NOMBRES_DIA: Record<string, string> = {
  entre: 'Entre semana', finde: 'Finde', hoy: 'Hoy', lun: 'Lunes', mar: 'Martes', 'mié': 'Miércoles', jue: 'Jueves',
  vie: 'Viernes', 'sáb': 'Sábado', dom: 'Domingo',
}
function mapaHoras(el: El, d: Datos, a: Acciones, abierto: boolean, modo: ModoHoras): RenderElement[] {
  const { Box, Text } = el
  const g = d.global
  const filas = horasDe(g, d.ahora, abierto, modo)
  const ahoraH = new Date(d.ahora).getHours()
  const ETIQUETA = 10
  const TOTAL = 6
  // el margen de la derecha, el de las cifras de la ficha y de «Por sesión» (su «xl», unos 26 px)
  const MARGEN = 26
  // las casillas, en lo que queda de la fila (unos 7,9 px por columna, menos el borde y el aire de la tarjeta, los huecos y
  // el margen)
  const celda = Math.max(7, Math.min(16, Math.floor((d.cols * 7.9 - 48 - (ETIQUETA + TOTAL) * 7.9 - 22 - MARGEN) / 24)))
  const iSel = d.ui.horaSel ? filas.findIndex(f => f.id === d.ui.horaSel?.fila) : -1
  const sel = iSel >= 0 ? d.ui.horaSel ?? null : null
  const n1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',')
  // con la tarjeta abierta, lo de alrededor de las casillas (el nombre, la cifra, las horas y la escala) la quita; las
  // casillas siguen pulsándose, y cambian la tarjeta por la suya
  const fuera = (key: string) => (sel ? toque(el, key, () => a.ui('horaSel', null)) : null)
  const fila = (f: FilaHoras) => (
    <Box key={`cu-f-${f.id}`} flexDirection="row" alignItems="center" gap="sm" paddingRight="xl">
      <Box width={ETIQUETA} flexShrink={0} position="relative">
        <Text size="caption" weight={f.fuerte ? 'bold' : undefined} color={f.fuerte ? T.t1 : T.t2} wrap="truncate-end">{f.nombre}</Text>
        {fuera(`cu-fx-${f.id}`)}
      </Box>
      <Box flexShrink={0} position="relative">
        {dibujo(el, filaHorasSvg(f.valores, celda, { ahora: f.fuerte ? ahoraH : undefined, sel: sel?.fila === f.id ? sel.hora : undefined }),
          24 * celda, ALTO_HORAS, `${f.nombre}, por horas`)}
        {f.valores ? zonaMapa(el, `cu-z-${f.id}`, f.id) : null}
      </Box>
      <Box flexGrow={1} />
      <Box width={TOTAL} flexShrink={0} flexDirection="row" justifyContent="flex-end" position="relative">
        {f.valores ? <Text size="caption" weight="bold" color={f.fuerte ? CIAN : T.t1} tabular>{`${n1(f.valores.reduce((s, x) => s + x, 0))} %`}</Text> : null}
        {fuera(`cu-ft-${f.id}`)}
      </Box>
    </Box>
  )
  const eje = (
    <Box key="cu-eje" flexDirection="row" alignItems="center" gap="sm" paddingRight="xl" position="relative">
      <Box width={ETIQUETA} flexShrink={0} />
      <Box flexShrink={0}>{dibujo(el, ejeHorasSvg(celda), 24 * celda, 13, 'las horas del día')}</Box>
      <Box flexGrow={1} />
      <Box width={TOTAL} flexShrink={0} flexDirection="row" justifyContent="flex-end"><Text size="caption" color={T.t3}>el día</Text></Box>
      {fuera('cu-feje')}
    </Box>
  )
  const escala = (
    <Box key="cu-esc" flexDirection="row" alignItems="center" gap="xs" justifyContent="flex-end" paddingRight="xl" position="relative">
      <Text size="caption" color={T.t3}>menos</Text>
      {dibujo(el, escalaHorasSvg(), 75, 12, 'de menos a más')}
      <Text size="caption" color={T.t3}>más</Text>
      {fuera('cu-fesc')}
    </Box>
  )
  const capas: RenderElement[] = []
  if (sel) {
    const x = detalleHora(g, d.ahora, sel.fila, sel.hora)
    const deDos = (n: number) => String(n).padStart(2, '0')
    // la tarjeta mide algo más de la mitad del mapa, y va en la esquina contraria a la casilla
    const anchoT = Math.max(190, Math.min(270, Math.round(d.cols * 7.9 * 0.58)))
    const dib = barrasCasillaSvg(x.hora, x.dia, modo, anchoT)
    const izquierda = sel.hora >= 12
    const abajo = iSel < filas.length / 2
    capas.push(
      <Box key="cu-tarjeta" position="absolute" {...(abajo ? { bottom: 0 } : { top: 0 })} {...(izquierda ? { left: 0 } : { right: 0 })}
        flexDirection="column" gap="xs" borderStyle="round" borderColor={T.acento} backgroundColor={T.tarjeta} paddingX="sm" paddingY="xs">
        <Text size="footnote" weight="bold" color={T.t1}>{`${NOMBRES_DIA[sel.fila] ?? sel.fila} · ${deDos(sel.hora)}:00–${deDos((sel.hora + 1) % 24)}:00`}</Text>
        {dibujo(el, dib.svg, dib.w, dib.h, `${NOMBRES_DIA[sel.fila] ?? sel.fila}, a las ${sel.hora}: lo de esa hora y del día, en la semana, el mes y el año`)}
      </Box>,
    )
  }
  return [<Box key="cu-mapa" flexDirection="column" gap="xs" position="relative">{[...filas.map(fila), eje, escala, ...capas]}</Box>]
}

// Lo hecho (antes «El día»; 28-nov: «lo mismo ahí, o poner dos botones, uno de día y otro histórico»): lo que
// acabó cada sesión, de su registro (los últimos nueve días), con lo más reciente arriba; de esta
// sesión (también lo de los otros ids con que se ha abierto) o de todas; y de hoy, de esta semana o todo, con sus tres
// botones a la derecha, como los de la ficha de Doc, y a la izquierda lo que se ve («Esta semana · 191 cosas»). Plegado,
// las cinco últimas; desplegado, por días (como mucho 40)
type HechoDe = { id: string; tag: string; rotulo: string; t: number; texto: string }
function loHecho(el: El, d: Datos, a: Acciones, todas: Ficha[]): RenderElement {
  const { Box, Text } = el
  const abiertoD = d.ui.abiertos.dia === true
  const todasD = d.ui.diaModo === 'todas'
  const claveDe = (id: string) => d.claves?.[id] ?? id
  const mia = d.yo ? claveDe(d.yo.id) : ''
  const lista: HechoDe[] = d.registros
    .filter(r => todasD || claveDe(r.id) === mia)
    .flatMap(r => {
      const f = todas.find(x => x.id === r.id)
      return Object.values(r.dias).flatMap(x => (x.hechos ?? []).map(h => ({ id: r.id, tag: f?.tag ?? r.tag, rotulo: f?.rotulo ?? r.rotulo, t: h.t, texto: h.texto })))
    })
    .sort((x, y) => y.t - x.t)
  const periodo = ['hoy', 'semana', 'todo'].includes(d.ui.diaPeriodo ?? '') ? d.ui.diaPeriodo as string : 'hoy'
  const cero = new Date(d.ahora).setHours(0, 0, 0, 0)
  const lunes = cero - ((new Date(cero).getDay() + 6) % 7) * 86400000
  const desde = periodo === 'hoy' ? cero : periodo === 'semana' ? lunes : 0
  const vistos = lista.filter(x => x.t > desde)
  // desplegado, como mucho 40: de todas, en nueve días, salen cientos (el panel no tiene scroll propio)
  const dado = abiertoD ? vistos.slice(0, 40) : vistos.slice(0, 5)
  const porDias = abiertoD && periodo !== 'hoy'
  const filas: unknown[] = []
  let dia = ''
  dado.forEach((x, i) => {
    const suyo = diaDicho(x.t, d.ahora)
    if (porDias && suyo !== dia) {
      dia = suyo
      filas.push(
        <Box key={`lh-d-${i}`} flexDirection="row" alignItems="center" gap="sm" paddingTop={i ? 'xs' : undefined}>
          <Box flexShrink={0}><Text size="caption" weight="bold" color={T.t2}>{suyo}</Text></Box>
          <Box flexGrow={1} minWidth={0}>{separador(el, `lh-dl-${i}`)}</Box>
        </Box>,
      )
    }
    filas.push(
      <Box key={`lh-${i}`} flexDirection="row" alignItems="center" gap="sm">
        {mini(el, x.tag, 16)}
        {todasD ? <Box width={7} flexShrink={0}><Text size="caption" weight="bold" color={esEsta(d, x.id) ? COLOR_ESTA : T.t1} wrap="truncate-end">{corto(x.rotulo, 9)}</Text></Box> : null}
        <Box flexShrink={0}><Text size="caption" color={T.t3} tabular>{porDias || diaDe(x.t) === diaDe(d.ahora) ? hora(x.t) : diaCorto(x.t)}</Text></Box>
        <Box flexGrow={1} minWidth={0}><Text size="footnote" wrap="truncate-end">{x.texto}</Text></Box>
      </Box>,
    )
  })
  const nadaTexto = periodo === 'hoy'
    ? (todasD ? 'Ninguna sesión ha acabado nada hoy todavía.' : 'Esta sesión aún no ha acabado nada hoy.')
    : periodo === 'semana' ? 'Nada esta semana todavía.' : 'Nada todavía.'
  const QUE: Record<string, string> = { hoy: 'Hoy', semana: 'Esta semana', todo: 'Todo' }
  return tarjeta(el, 'dia', [
    cabecera(el, {
      key: 'dia-cab', icono: 'lista', titulo: 'Lo hecho', cuenta: vistos.length,
      derecha: (
        <Box key="dia-modo" flexDirection="row" gap="xs">
          {filtro(el, 'dia-sesion', { texto: 'Sesión', activo: !todasD, color: !todasD ? T.acento : undefined }, () => a.ui('diaModo', 'sesion'))}
          {filtro(el, 'dia-todas', { texto: 'Todas', activo: todasD, color: todasD ? T.acento : undefined }, () => a.ui('diaModo', 'todas'))}
        </Box>
      ),
      plegable: { clave: 'dia', abierto: abiertoD, a },
    }),
    // a la izquierda, lo que se ve; a la derecha, los botones («Esta semana · 191 cosas»)
    <Box key="dia-per" flexDirection="row" alignItems="center" gap="xs">
      <Box flexGrow={1} minWidth={0}><Text size="caption" color={T.t3} wrap="truncate-end">{`${QUE[periodo] ?? ''} · ${plural(vistos.length, 'cosa', 'cosas')}`}</Text></Box>
      {[['hoy', 'Hoy'], ['semana', 'Semana'], ['todo', 'Todo']].map(([k, texto]) =>
        boton(el, `dia-per-${k}`, { texto: texto as string, tipo: periodo === k ? 'borde' : 'suave', alto: 20 }, () => a.ui('diaPeriodo', k as string)))}
    </Box>,
    ...(!dado.length ? [<Text key="dia-nada" size="footnote" color={T.t3}>{nadaTexto}</Text>] : filas),
    ...(abiertoD && vistos.length > dado.length
      ? [<Text key="dia-mas" size="caption" color={T.t3}>{`Y ${vistos.length - dado.length} más, de antes.`}</Text>]
      : !abiertoD && vistos.length > dado.length
        ? [<Text key="dia-mas" size="caption" color={T.t3}>{`Y ${vistos.length - dado.length} más: despliega para verlas.`}</Text>]
        : []),
  ])
}
