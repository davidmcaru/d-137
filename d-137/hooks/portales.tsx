// La pestaña Cuota, la cuota y el día (confirmada en la iteración 9; antes «Cuota y día»): la ficha con la pistola de
// portales y sus filas Semana, Hoy y 5 h, plegable (desplegada, la semana día a día); lo de cada sesión; cuándo lo
// usas, por horas; y el día, lo que hizo cada sesión. Por defecto, todo plegado
import type { RenderElement } from 'claude-code'

import type { Cuota, Ficha } from '../types'
import {
  deEstaSemana, detalleHora, gastadoDesde, horasDe, porSesion, puntosPorDolar, ritmo, semanaDiaADia, tocaHasta, usoDia,
  ventanaSemana,
} from './calculos'
import type { FilaHoras, ModoHoras, SemanaCuota } from './calculos'
import type { Acciones, Datos, El } from './comun'
import {
  AMARILLO, cabecera, CIAN, COLOR_ESTA, corto, diaCorto, diaDicho, dibujo, dibujoLleno, dolares, esEsta, ficha, figuraEn, hora, ico,
  interiorTarjeta, millones, mini, pct, pct0, plural, tarjeta, VERDE,
} from './comun'
import { fijaDe } from './dibujos'
import { diaDe } from './fichas'
import {
  ALTO_HORAS, barrasCasillaSvg, COLORES_TOCA, cuadroTrazos, dosBarrasSvg, ejeHorasSvg, escalaHorasSvg, filaHorasSvg, rayaMedia, semanaSvg,
} from './graficas'
import { anchoFiltro, anchoFiltros, anchoTexto, barra, filtro, icono, separador, svgPulsable, T, toque, zonaMapa } from './kit'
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
  // botones: el histórico (todas las semanas que hay), el año (52) o el mes (4), por defecto (28-nov: «3 botones con
  // opciones mes, trimestre y año»; desde el 1-dic, el histórico en vez del trimestre, y en ese orden). El ojo, a la
  // derecha del todo, enseña u oculta las cifras de la media; por defecto, ocultas. Las rayas de la media y las cifras de
  // la semana (la blanca, la azul de hoy y la verde) se ven siempre
  const abiertoF = d.ui.abiertos.ficha === true
  const MEDIAS: [string, string, number, string][] = [
    ['historico', 'Histórico', Infinity, 'de todo el histórico'], ['ano', 'Año', 52, 'del último año'], ['mes', 'Mes', 4, 'del último mes'],
  ]
  const media = MEDIAS.find(m => m[0] === (d.ui.semanaMedia || 'mes')) ?? (MEDIAS[2] as [string, string, number, string])
  const cifrasMedia = d.ui.semanaCifras === true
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
            {filtro(el, 'sem-ojo', { icono: 'ojo', activo: cifrasMedia, color: cifrasMedia ? T.acento : undefined }, () => a.ui('semanaCifras', !cifrasMedia))}
          </Box>
        </Box>
        {dibujo(el, semanaSvg(semanaDiaADia(g, cuotaV, d.ahora, media[2]), ancho, { cifrasMedia }), ancho, 140, 'La semana, día a día')}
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
      cols: d.cols, anchoDerecha: anchoTexto(totales, 11.5) + 7 + anchoFiltro({ texto: UNIDADES[unidad]?.texto ?? '%' }),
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

  // Cuándo lo usas: el mapa de las horas (28-oct), con cuatro modos (28-nov: «año, mes y semana»; desde el 1-dic, también
  // «Histórico», delante; antes, «Media» y «Esta semana»): la media de todo, la del último año, la del último mes o lo de
  // esta semana
  const abiertoC = d.ui.abiertos.cuando === true
  const modo: ModoHoras = d.ui.cuandoModo === 'historico' ? 'historico' : d.ui.cuandoModo === 'ano' ? 'ano'
    : d.ui.cuandoModo === 'mes' || d.ui.cuandoModo === 'media' ? 'mes' : 'semana'
  const hayHoras = Object.keys(g.horas).length > 0
  // la semana de la cuota, la de la ficha (desde el 1-dic; antes, de lunes a domingo) y, con «Semana», lo que te toca de aquí
  // a la renovación para llegar al 100 % (1-dic)
  const semC: SemanaCuota = {
    inicio: vent.inicio, fin: vent.fin, ...(modo === 'semana' && haySemana ? { toca: tocaHasta(g, semana, d.ahora, vent.fin) } : {}),
  }
  const filasC = hayHoras ? horasDe(g, d.ahora, abiertoC, modo, semC) : []
  // Con la tarjeta de una casilla abierta, un clic en cualquier otro sitio la quita (1-dic): una zona encima de cada una de
  // las otras tarjetas (ese clic solo la quita), del título de esta y de lo de alrededor de las casillas (mapaHoras), y
  // otra debajo de todo, para los huecos. Los botones la quitan como siempre (ui.press, en register.tsx), y otra casilla
  // la cambia por la suya
  const conTarjeta = !!d.ui.horaSel && filasC.some(f => f.id === d.ui.horaSel?.fila)
  const quita = () => a.ui('horaSel', null)
  const tapa = (key: string, t: RenderElement): RenderElement => (conTarjeta ? (
    <Box key={`${key}-tapa`} flexDirection="column" position="relative">
      {t}
      {toque(el, `${key}-fuera`, quita)}
    </Box>
  ) : t)
  // sus botones, junto al título o, si no caben, debajo (1-dic)
  const MODOS_CU: [ModoHoras, string][] = [['historico', 'Histórico'], ['ano', 'Año'], ['mes', 'Mes'], ['semana', 'Semana']]
  const cuando = tarjeta(el, 'cuando', [
    cabecera(el, {
      key: 'cu-cab', icono: 'calendario', titulo: 'Cuándo lo usas', tapa: conTarjeta ? toque(el, 'cu-fcab', quita) : null,
      cols: d.cols, anchoDerecha: anchoFiltros(MODOS_CU.map(([, texto]) => ({ texto }))),
      derecha: (
        <Box key="cu-modo" flexDirection="row" flexWrap="wrap" gap="xs">
          {MODOS_CU.map(([k, texto]) =>
            filtro(el, `cu-${k}`, { texto, activo: modo === k, color: modo === k ? T.acento : undefined }, () => a.ui('cuandoModo', k)))}
        </Box>
      ),
      plegable: { clave: 'cuando', abierto: abiertoC, a },
    }),
    ...(hayHoras ? mapaHoras(el, d, a, filasC, modo, semC)
      : [<Text key="cu-nada" size="footnote" color={T.t3} wrap="wrap">Se va llenando hora a hora desde hoy.</Text>]),
  ])

  return [...(conTarjeta ? [toque(el, 'cu-fuera', quita)] : []).filter((x): x is RenderElement => x !== null),
    tapa('ficha', cabeza), tapa('porsesion', porSes), cuando, tapa('dia', loHecho(el, d, a, todas))]
}

// El mapa de «Cuándo lo usas»: cada fila en su caja, con su nombre, sus 24 casillas (con su
// zona, que dice cuál se pulsa: mapa.tsx) y, a la derecha, en el hueco que quedaba, lo de ese día entero (o la media de un
// día); debajo, las horas y la escala, de menos a más, sin texto («sin texto fuera»). Al pulsar una casilla, su
// tarjeta, encima del mapa, en la esquina contraria a la casilla para no taparla: lo de esa hora y lo del día entero, en
// todos los modos. Se quita al pulsar fuera (lo de alrededor de las casillas, un botón del panel, con ui.press, en
// register.tsx, o, desde el 1-dic, cualquier otro sitio: pestanaPortales) o la misma casilla, sin equis; otra casilla la
// cambia por la suya (28-nov: «se debería cerrar al
// clicar fuera, no al darle a la x, y permitirte clicar otro sin cerrar el actual»). Las cifras de la derecha, con el
// margen de las de la ficha y de «Por sesión» (28-nov: «alineados en la misma vertical»)
const NOMBRES_DIA: Record<string, string> = {
  entre: 'Entre semana', finde: 'Finde', hoy: 'Hoy', lun: 'Lunes', mar: 'Martes', 'mié': 'Miércoles', jue: 'Jueves',
  vie: 'Viernes', 'sáb': 'Sábado', dom: 'Domingo',
}
function mapaHoras(el: El, d: Datos, a: Acciones, filas: FilaHoras[], modo: ModoHoras, semC: SemanaCuota): RenderElement[] {
  const { Box, Button, Text } = el
  const g = d.global
  const ahoraH = new Date(d.ahora).getHours()
  const ETIQUETA = 10
  const TOTAL = 6
  // el margen de la derecha, el de las cifras de la ficha y de «Por sesión» (su «xl», unos 26 px)
  const MARGEN = 26
  // Las casillas, en lo que queda de la fila (unos 7,9 px por columna, menos el borde y el aire de la tarjeta, los tres
  // huecos y el margen). A lo ancho, el nombre en 10 columnas (donde empiezan las barras de «Por sesión»; 28-oct) y
  // el margen de las demás cifras; si así las casillas no llegan a 7 px, el nombre en lo justo, sin margen y con menos
  // hueco, con casillas de 6 o 7 px; y si ni así caben, cada fila en dos líneas: el nombre y su cifra arriba y las casillas
  // debajo, a todo lo ancho (1-dic: en un panel estrecho, el mapa se salía por la derecha). Y en uno ancho, hasta 28 px y
  // más altas, para que llenen la fila (1-dic: con 16 como mucho, en un panel ancho quedaba un hueco grande antes de la
  // cifra)
  const interior = interiorTarjeta(d.cols)
  const MAXIMA = 28
  const celdaAncha = Math.floor((interior - (ETIQUETA + TOTAL) * 7.9 - 3 * 11 - MARGEN) / 24)
  const etiquetaJusta = Math.ceil((Math.max(0, ...filas.map(f => anchoTexto(f.nombre, 11.5, !!f.fuerte))) + 2) / 7.9)
  const celdaJusta = Math.floor((interior - (etiquetaJusta + TOTAL) * 7.9 - 3 * 7) / 24)
  const forma: 'ancha' | 'justa' | 'dos' = celdaAncha >= 7 ? 'ancha' : celdaJusta >= 6 ? 'justa' : 'dos'
  const celda = forma === 'ancha' ? Math.min(MAXIMA, celdaAncha) : forma === 'justa' ? Math.min(7, celdaJusta)
    : Math.max(5, Math.min(MAXIMA, Math.floor(interior / 24)))
  const alto = Math.max(ALTO_HORAS, Math.min(20, Math.round(celda * 0.72)))
  // lo que te toca, cada casilla por su parte de lo que más te toca (graficas.ts, colorToca)
  const maxToca = Math.max(0, ...Object.values(semC.toca?.horas ?? {}))
  const etiqueta = forma === 'ancha' ? ETIQUETA : etiquetaJusta
  const hueco = forma === 'ancha' ? 'sm' : 'xs'
  const margen = forma === 'ancha' ? { paddingRight: 'xl' as const } : {}
  const iSel = d.ui.horaSel ? filas.findIndex(f => f.id === d.ui.horaSel?.fila) : -1
  const sel = iSel >= 0 ? d.ui.horaSel ?? null : null
  const n1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',')
  // con la tarjeta abierta, lo de alrededor de las casillas (el nombre, el hueco, la cifra, las horas y la escala) la quita;
  // las casillas siguen pulsándose, y cambian la tarjeta por la suya
  const fuera = (key: string) => (sel ? toque(el, key, () => a.ui('horaSel', null)) : null)
  const nombreF = (f: FilaHoras) => (
    <Box width={etiqueta} flexShrink={0} position="relative">
      <Text size="caption" weight={f.fuerte ? 'bold' : undefined} color={f.fuerte ? T.t1 : T.t2} wrap="truncate-end">{f.nombre}</Text>
      {fuera(`cu-fx-${f.id}`)}
    </Box>
  )
  const casillasF = (f: FilaHoras) => (
    <Box flexShrink={0} position="relative">
      {dibujo(el, filaHorasSvg(f.valores, celda, { ahora: f.fuerte ? ahoraH : undefined, sel: sel?.fila === f.id ? sel.hora : undefined,
        dias: f.dias, toca: f.toca, renueva: f.renueva, maxToca, alto }), 24 * celda, alto, `${f.nombre}, por horas`)}
      {f.valores || f.toca ? zonaMapa(el, `cu-z-${f.id}`, f.id) : null}
    </Box>
  )
  const huecoF = (f: FilaHoras) => <Box flexGrow={1} {...(sel ? { height: 1, position: 'relative' as const } : {})}>{fuera(`cu-fsp-${f.id}`)}</Box>
  const cifraF = (f: FilaHoras) => (
    <Box width={TOTAL} flexShrink={0} flexDirection="row" justifyContent="flex-end" position="relative">
      {f.valores ? <Text size="caption" weight="bold" color={f.fuerte ? CIAN : T.t1} tabular>{`${n1(f.valores.reduce((s, x) => s + x, 0))} %`}</Text> : null}
      {fuera(`cu-ft-${f.id}`)}
    </Box>
  )
  const fila = (f: FilaHoras) => (forma === 'dos' ? (
    <Box key={`cu-f-${f.id}`} flexDirection="column" gap="xs">
      <Box flexDirection="row" alignItems="center" gap="xs">{nombreF(f)}{huecoF(f)}{cifraF(f)}</Box>
      <Box flexDirection="row">{casillasF(f)}</Box>
    </Box>
  ) : (
    <Box key={`cu-f-${f.id}`} flexDirection="row" alignItems="center" gap={hueco} {...margen}>
      {nombreF(f)}{casillasF(f)}{huecoF(f)}{cifraF(f)}
    </Box>
  ))
  const eje = (
    <Box key="cu-eje" flexDirection="row" alignItems="center" gap={hueco} {...margen} position="relative">
      {forma === 'dos' ? null : <Box width={etiqueta} flexShrink={0} />}
      <Box flexShrink={0}>{dibujo(el, ejeHorasSvg(celda), 24 * celda, 13, 'las horas del día')}</Box>
      <Box flexGrow={1} />
      {/* en dos líneas, las casillas van de lado a lado y la cifra de cada fila, junto a su nombre: sin «el día» */}
      {forma === 'dos' ? null : (
        <Box width={TOTAL} flexShrink={0} flexDirection="row" justifyContent="flex-end"><Text size="caption" color={T.t3}>el día</Text></Box>
      )}
      {fuera('cu-feje')}
    </Box>
  )
  // con «Semana», en verde lo que te toca de aquí a la renovación, y cómo acabarías a tu ritmo (1-dic)
  const t = modo === 'semana' ? semC.toca : undefined
  // lo que cabe en una fila, sin el aire de la derecha (paddingRight «xl», 26 px): la leyenda del verde, entera junto a la
  // escala o, si no cabe, corta y, si tampoco, en su propia fila (1-dic: en un panel estrecho se partía en dos líneas)
  const sitio = interior - (forma === 'ancha' ? MARGEN : 0)
  const anchoEscala = anchoTexto('menos', 11.5) + 7 + 75 + 7 + anchoTexto('más', 11.5)
  const LEYENDA = ['lo que te toca hasta el 100 %', 'lo que te toca']
  const leyenda = LEYENDA.find(x => 10 + 7 + anchoTexto(x, 11.5) + 7 + anchoEscala <= sitio)
  const verdeL = t ? (
    <Box key="cu-esc-v" flexDirection="row" alignItems="center" gap="xs">
      {dibujo(el, `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="12" viewBox="0 0 10 12"><rect x="0.5" y="1.5" width="9" height="9" rx="2" fill="${COLORES_TOCA[3]}"/></svg>`, 10, 12, 'lo que te toca')}
      <Text size="caption" color={T.t3}>{leyenda ?? LEYENDA[1]}</Text>
    </Box>
  ) : null
  const escalaL = (
    <Box key="cu-esc-e" flexDirection="row" alignItems="center" gap="xs">
      <Text size="caption" color={T.t3}>menos</Text>
      {dibujo(el, escalaHorasSvg(), 75, 12, 'de menos a más')}
      <Text size="caption" color={T.t3}>más</Text>
    </Box>
  )
  const escala = t && !leyenda ? (
    <Box key="cu-esc" flexDirection="column" gap="xs" {...margen} position="relative">
      {verdeL}
      <Box flexDirection="row" justifyContent="flex-end">{escalaL}</Box>
      {fuera('cu-fesc')}
    </Box>
  ) : (
    <Box key="cu-esc" flexDirection="row" alignItems="center" gap="xs" justifyContent="flex-end" {...margen} position="relative">
      {verdeL}
      {t ? <Box flexGrow={1} /> : null}
      {escalaL}
      {fuera('cu-fesc')}
    </Box>
  )
  // en una línea (1-dic): el ritmo, el de las últimas 12 semanas, como el reparto; y si el panel es estrecho, aún más corta
  const proy = t ? 100 - t.queda + t.ritmo : 0
  const frases = !t ? [] : t.sobra > 0.05
    ? [`Ni a tu máximo llegarías al 100 %: te sobraría un ${n1(t.sobra)} %.`, `Ni a tu máximo llegas: sobra un ${n1(t.sobra)} %.`]
    : proy >= 99.95 ? ['A tu ritmo llegarías al 100 % antes de que se renueve.', 'A tu ritmo llegarías al 100 %.']
      : [`A tu ritmo acabarías en ${n1(proy)} %: te sobraría un ${n1(100 - proy)} %.`, `A tu ritmo, ${n1(proy)} %: te sobraría un ${n1(100 - proy)} %.`]
  const aviso = frases.find(x => anchoTexto(x, 11.5) <= sitio) ?? frases[frases.length - 1] ?? null
  const ritmoT = aviso ? (
    <Box key="cu-ritmo" flexDirection="row" {...margen} position="relative">
      <Text size="caption" color={T.t2} wrap="wrap">{aviso}</Text>
      {fuera('cu-fritmo')}
    </Box>
  ) : null
  const capas: RenderElement[] = []
  if (sel) {
    const x = detalleHora(g, d.ahora, sel.fila, sel.hora, semC)
    const deDos = (n: number) => String(n).padStart(2, '0')
    // la tarjeta mide algo más de la mitad del mapa, y va en la esquina contraria a la casilla
    const anchoT = Math.max(190, Math.min(270, Math.round(d.cols * 7.9 * 0.58)))
    const dib = barrasCasillaSvg(x.hora, x.dia, modo, anchoT, {
      queDia: sel.fila === 'entre' ? 'De lunes a viernes' : sel.fila === 'finde' ? 'Sábado y domingo' : undefined,
      ...(modo === 'semana' && typeof x.toca === 'number' ? { toca: x.toca, suele: x.suele } : {}),
    })
    const izquierda = sel.hora >= 12
    const abajo = iSel < filas.length / 2
    capas.push(
      <Box key="cu-tarjeta" position="absolute" {...(abajo ? { bottom: 0 } : { top: 0 })} {...(izquierda ? { left: 0 } : { right: 0 })}
        flexDirection="column" gap="xs" borderStyle="round" borderColor={T.acento} backgroundColor={T.tarjeta} paddingX="sm" paddingY="xs">
        {/* con su equis, arriba a la derecha, para cerrarla siempre (1-dic) */}
        <Box flexDirection="row" alignItems="center" gap="sm">
          <Text size="footnote" weight="bold" color={T.t1}>{`${NOMBRES_DIA[sel.fila] ?? sel.fila} · ${deDos(sel.hora)}:00–${deDos((sel.hora + 1) % 24)}:00`}</Text>
          <Box flexGrow={1} />
          {el.Svg
            ? svgPulsable(el, 'cu-det-x', `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">${icono('x', 4, 4, 12, T.t2, 2.4)}</svg>`,
              20, 20, 'Cerrar la tarjeta', () => a.ui('horaSel', null))
            : <Button key="cu-det-x" label="✕" onPress={() => a.ui('horaSel', null)} />}
        </Box>
        {dibujo(el, dib.svg, dib.w, dib.h, `${NOMBRES_DIA[sel.fila] ?? sel.fila}, a las ${sel.hora}: lo de esa hora y del día, en la semana, el mes, el año y todo el histórico${
          modo === 'semana' && typeof x.toca === 'number' ? '; en verde, lo que te toca, y la raya azul, lo que sueles' : ''}`)}
      </Box>,
    )
  }
  return [<Box key="cu-mapa" flexDirection="column" gap="xs" position="relative">{[...filas.map(fila), eje, escala, ritmoT, ...capas]}</Box>]
}

// Lo hecho (antes «El día»; 28-nov: «lo mismo ahí, o poner dos botones, uno de día y otro histórico»): lo que
// acabó cada sesión, de su registro (los últimos nueve días) y, desde el 1-dic, de lo guardado sin caducar
// (hecho/<id>.json), con lo más reciente arriba; de esta sesión (también lo de los otros ids con que se ha abierto) o de
// todas; y de hoy, de esta semana, de este mes, de este año o todo, con sus botones a la derecha, igual de altos que
// «Sesión» y «Todas» (1-dic), y a la izquierda lo que se ve («Esta semana · 191 cosas»). Plegado, las cinco últimas;
// desplegado, por días (como mucho 40)
type HechoDe = { id: string; tag: string; rotulo: string; t: number; texto: string }
function loHecho(el: El, d: Datos, a: Acciones, todas: Ficha[]): RenderElement {
  const { Box, Text } = el
  const abiertoD = d.ui.abiertos.dia === true
  const todasD = d.ui.diaModo === 'todas'
  const claveDe = (id: string) => d.claves?.[id] ?? id
  const mia = d.yo ? claveDe(d.yo.id) : ''
  // de los registros (lo de estos días, también lo que aún no ha pasado a lo guardado) y de lo guardado sin caducar: cada
  // cosa, una vez (por su sesión, su hora y su texto)
  const fuentes = [
    ...d.registros.map(r => ({ id: r.id, tag: r.tag, rotulo: r.rotulo, hechos: Object.values(r.dias).flatMap(x => x.hechos ?? []) })),
    ...(d.hechos ?? []),
  ]
  const yaVisto = new Set<string>()
  const lista: HechoDe[] = fuentes
    .filter(r => todasD || claveDe(r.id) === mia)
    .flatMap(r => {
      const f = todas.find(x => x.id === r.id)
      return r.hechos.filter(h => {
        const k = `${r.id}|${h.t}|${h.texto}`
        if (yaVisto.has(k)) return false
        yaVisto.add(k)
        return true
      }).map(h => ({ id: r.id, tag: f?.tag ?? r.tag, rotulo: f?.rotulo ?? r.rotulo, t: h.t, texto: h.texto }))
    })
    .sort((x, y) => y.t - x.t)
  const PERIODOS: [string, string][] = [['hoy', 'Hoy'], ['semana', 'Semana'], ['mes', 'Mes'], ['ano', 'Año'], ['todo', 'Todo']]
  const periodo = PERIODOS.some(([k]) => k === d.ui.diaPeriodo) ? d.ui.diaPeriodo as string : 'hoy'
  const cero = new Date(d.ahora).setHours(0, 0, 0, 0)
  const lunes = cero - ((new Date(cero).getDay() + 6) % 7) * 86400000
  // el mes, desde el día 1, y el año, desde el 1 de enero, como la semana, desde el lunes
  const dia1 = new Date(cero).setDate(1)
  const enero = new Date(new Date(cero).getFullYear(), 0, 1).getTime()
  const desde = periodo === 'hoy' ? cero : periodo === 'semana' ? lunes : periodo === 'mes' ? dia1 : periodo === 'ano' ? enero : 0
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
    : periodo === 'semana' ? 'Nada esta semana todavía.' : periodo === 'mes' ? 'Nada este mes todavía.'
      : periodo === 'ano' ? 'Nada este año todavía.' : 'Nada todavía.'
  const QUE: Record<string, string> = { hoy: 'Hoy', semana: 'Esta semana', mes: 'Este mes', ano: 'Este año', todo: 'Todo' }
  // los periodos, a la derecha de lo que se ve o, si no caben con al menos unos 100 px de eso, debajo, en su propia fila
  // (1-dic)
  const anchoPer = anchoFiltros(PERIODOS.map(([, texto]) => ({ texto })))
  const perDebajo = 100 + 7 + anchoPer > interiorTarjeta(d.cols)
  const queSeVe = (
    <Box key="dia-que" flexGrow={1} minWidth={0}>
      <Text size="caption" color={T.t3} wrap="truncate-end">{`${QUE[periodo] ?? ''} · ${plural(vistos.length, 'cosa', 'cosas')}`}</Text>
    </Box>
  )
  const botonesPer = PERIODOS.map(([k, texto]) =>
    filtro(el, `dia-per-${k}`, { texto, activo: periodo === k, color: periodo === k ? T.acento : undefined }, () => a.ui('diaPeriodo', k)))
  return tarjeta(el, 'dia', [
    cabecera(el, {
      key: 'dia-cab', icono: 'lista', titulo: 'Lo hecho', cuenta: vistos.length,
      cols: d.cols, anchoDerecha: anchoFiltros([{ texto: 'Sesión' }, { texto: 'Todas' }]),
      derecha: (
        <Box key="dia-modo" flexDirection="row" gap="xs">
          {filtro(el, 'dia-sesion', { texto: 'Sesión', activo: !todasD, color: !todasD ? T.acento : undefined }, () => a.ui('diaModo', 'sesion'))}
          {filtro(el, 'dia-todas', { texto: 'Todas', activo: todasD, color: todasD ? T.acento : undefined }, () => a.ui('diaModo', 'todas'))}
        </Box>
      ),
      plegable: { clave: 'dia', abierto: abiertoD, a },
    }),
    // a la izquierda, lo que se ve; a la derecha, los botones («Esta semana · 191 cosas»)
    ...(perDebajo ? [
      <Box key="dia-per-que" flexDirection="row">{queSeVe}</Box>,
      <Box key="dia-per" flexDirection="row" flexWrap="wrap" gap="xs">{botonesPer}</Box>,
    ] : [
      <Box key="dia-per" flexDirection="row" alignItems="center" gap="xs">{[queSeVe, ...botonesPer]}</Box>,
    ]),
    ...(!dado.length ? [<Text key="dia-nada" size="footnote" color={T.t3}>{nadaTexto}</Text>] : filas),
    ...(abiertoD && vistos.length > dado.length
      ? [<Text key="dia-mas" size="caption" color={T.t3}>{`Y ${vistos.length - dado.length} más, de antes.`}</Text>]
      : !abiertoD && vistos.length > dado.length
        ? [<Text key="dia-mas" size="caption" color={T.t3}>{`Y ${vistos.length - dado.length} más: despliega para verlas.`}</Text>]
        : []),
  ])
}
