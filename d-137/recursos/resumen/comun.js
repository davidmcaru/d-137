// Lo común a todos los aspectos del resumen: las cuentas del movimiento, las cifras, las frases y los personajes. Las cifras (D) las pone el mod al montar la página
// (resumen-pagina.ts), y todo lo que se lee sale de ellas: vale para cualquier trimestre y para el año
const D = window.D
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tramo = (t, a, b) => lim((t - a) / (b - a)), mezcla = (a, b, x) => a + (b - a) * x
const sale = x => 1 - Math.pow(1 - x, 4)
const suma = l => l.reduce((a, b) => a + b, 0)

// ——— Las cifras ———
const f0 = v => Math.round(v).toLocaleString('es-ES', { useGrouping: 'always' })
const f1 = v => v.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const horasDe = (v, enteras = 10) => (v >= enteras ? f0(v) : f1(v))
// los tokens, en miles de millones o en millones
const tokens = v => (v >= 1e9 ? [f1(v / 1e9), 'mil M'] : [f0(v / 1e6), 'M'])
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const May = s => s[0].toUpperCase() + s.slice(1)
const plural = (n, uno, varios) => `${f0(n)} ${n === 1 ? uno : varios}`
const lista = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0] ?? '')
const UNIDAD = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve']
const DECENA = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
// Un número en letra, delante de lo que cuenta: «una semana», «veintiún días»; de cien para arriba, en cifras
const letra = (n, fem = false) => {
  if (n > 99) return f0(n)
  const s = n < 30 ? UNIDAD[n] : DECENA[Math.floor(n / 10)] + (n % 10 ? ` y ${UNIDAD[n % 10]}` : '')
  return n % 10 === 1 && n !== 11 ? s.replace(/uno$/, fem ? 'una' : n === 21 ? 'ún' : 'un') : s
}

// ——— Las fechas ———
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const parte = d => d.split('-').map(Number), mesDe = m => MES[parte(m)[1] - 1], corto = s => s.slice(0, 3)
const fecha = d => `${parte(d)[2]} de ${mesDe(d)}`, fechaCorta = d => `${parte(d)[2]}-${corto(mesDe(d))}`
const alDia = d => new Date(`${d}T12:00:00`), clave = f => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
const masDias = (d, n) => { const f = alDia(d); f.setDate(f.getDate() + n); return clave(f) }, semanaDe = d => (alDia(d).getDay() + 6) % 7

// ——— El periodo ———
const ANO = D.periodo.clase === 'ano', ESTACION = ['invierno', 'primavera', 'verano', 'otoño']
const P = (() => {
  const p = D.periodo, e = ESTACION[p.trimestre - 1], a = D.antes, hoy = parte(D.hecho)[0]
  const rango = ANO ? String(p.ano) : `${MES[p.trimestre * 3 - 3]} a ${MES[p.trimestre * 3 - 1]}`
  // con qué se compara: si de antes no están todos sus meses, se dicen cuáles
  const previo = !a ? '' : ANO ? String(p.ano - 1) : ESTACION[(p.trimestre + 2) % 4]
  const meses = !a ? '' : a.entero ? previo : ANO ? `${previo}, desde ${mesDe(a.meses[0])}` : lista(a.meses.map(mesDe))
  return {
    e, titulo: ANO ? String(p.ano) : e, tu: ANO ? 'Tu año' : 'Tu trimestre', el: ANO ? 'el año' : 'el trimestre', un: ANO ? 'año' : 'trimestre',
    este: ANO ? (hoy === p.ano ? 'este año' : `en ${p.ano}`) : `${e === 'primavera' ? 'esta' : 'este'} ${e}`,
    rango, de: ANO ? `de ${p.ano}` : `de ${rango} de ${p.ano}`, previo, meses,
    // en cuánto tiempo: si aún no ha acabado, en lo que va
    en: D.hoy < masDias(p.hasta, -7) ? `en lo que va de ${ANO ? 'año' : 'trimestre'}` : D.mesesN >= 1.5 ? `en ${letra(Math.round(D.mesesN))} meses` : 'en un mes',
  }
})()
// Todos los días del periodo hasta hoy, con lo que se trabajó
const TODOS = (() => { const o = []; for (let d = D.periodo.desde; d <= D.hoy; d = masDias(d, 1)) o.push({ d, n: parte(d)[2], m: d.slice(0, 7), sem: semanaDe(d), h: D.dias[d]?.h ?? 0 }); return o })()
// Los meses que se enseñan, con su nombre entero o, si son muchos, corto
const HORAS = D.meses.map(m => m.h), nombreMes = m => (D.meses.length > 4 ? corto(mesDe(m)) : mesDe(m))
// Cuánto más o menos que antes, dicho con palabras: «casi el triple que en agosto y septiembre»
const VECES = [[.28, 'mucho menos', 0], [.42, 'un tercio', 1], [.58, 'la mitad', 0], [.72, 'dos tercios', 1], [.95, 'algo menos', 0], [1.06, 'lo mismo', 0], [1.3, 'algo más', 0], [1.7, 'una vez y media', 1], [1.93, 'casi el doble', 0], [2.15, 'el doble', 0], [2.6, 'más del doble', 0], [2.95, 'casi el triple', 0], [3.15, 'el triple', 0], [3.6, 'más del triple', 0]]
const frente = (r, con = P.meses) => { const [, s, lo] = VECES.find(([v]) => r < v) ?? [0, `${letra(Math.min(99, Math.round(r)), true)} veces`, 1]; return `${s} ${lo ? 'de lo de' : 'que en'} ${con}`.replace('veces de lo de', 'veces lo de').replace('media de lo de', 'media lo de') }
const AL_MES = D.total.h / D.mesesN, RAZON = D.antes ? AL_MES / D.antes.h : 0

// Quién trabajó, si casi todo lo hizo alguien con su personaje: antes de tener el mod, las sesiones no lo llevaban
const CON_CARA = suma(D.reparto.map(x => x.h)) / (D.total.h || 1) > .6 ? D.reparto : []
// El nombre de una sesión, sin lo que va detrás de los dos puntos
const limpio = n => n.replace(/:.*$/, '').replace(/^([A-Za-z]+-[A-Za-z]?\d+) - /, '$1 ')

// ——— Los dibujos ———
const caraDe = t => (D.svg[t] ? t : D.sinCara)
const dib = (k, alto, estilo = '') => { const s = D.svg[k]; return s ? `<span style="display:inline-block;height:${alto}px;width:${Math.round((alto * s.w) / s.h)}px;${estilo}">${s.svg.replace('<svg ', '<svg width="100%" height="100%" shape-rendering="crispEdges" ')}</span>` : '' }
// Los textos que dependen de las cifras, encogidos hasta que quepan: data-cabe="ancho" o "ancho alto", en puntos de la historia. El ancho, el de lo escrito
const cabe = r => { const g = document.createRange(); for (const e of r.querySelectorAll('[data-cabe]')) { const [w, h] = e.dataset.cabe.split(' ').map(Number), k = r.getBoundingClientRect().width / 1080 || 1; let t = parseFloat(getComputedStyle(e).fontSize); g.selectNodeContents(e); for (let i = 0; i < 80 && t > 12 && (g.getBoundingClientRect().width / k > w || (h && e.offsetHeight > h)); i++) { t *= .98; e.style.fontSize = `${t}px` } } }
const pon = (e, v) => { if (e && e.textContent !== v) e.textContent = v }
const cuentaA = (e, v, t, a, b, f = f0) => pon(e, f(v * sale(tramo(t, a, b))))
